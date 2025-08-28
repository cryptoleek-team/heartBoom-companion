# Copyright (c) Microsoft. All rights reserved.
# Licensed under the MIT license.

import os
import time
from watchdog.events import FileSystemEventHandler
from watchdog.observers import Observer
import azure.cognitiveservices.speech as speechsdk
from azure.cognitiveservices.speech import PropertyId
import datetime
import html
import json
import os
import pytz
import random
import re
import requests
import threading
import time
import traceback
import uuid
from flask import Flask, Response, render_template, request
from azure.identity import DefaultAzureCredential
from dotenv import load_dotenv
from flask_cors import CORS
from flask import Flask, jsonify
import regex as re
import base64
import requests

# Load environment variables from .env file
load_dotenv()

# Create the Flask app
app = Flask(__name__, template_folder='.')
CORS(app)

# Environment variables
# Speech resource (required)
speech_region = os.getenv('SPEECH_REGION')
speech_key = os.getenv('SPEECH_KEY')
speech_private_endpoint = os.getenv('SPEECH_PRIVATE_ENDPOINT')
speech_resource_url = os.getenv('SPEECH_RESOURCE_URL')
user_assigned_managed_identity_client_id = os.getenv('USER_ASSIGNED_MANAGED_IDENTITY_CLIENT_ID')
# OpenAI resource (required for chat scenario)
azure_openai_endpoint = os.getenv('AZURE_OPENAI_ENDPOINT')
azure_openai_api_key = os.getenv('AZURE_OPENAI_API_KEY')
azure_openai_deployment_name = os.getenv('AZURE_OPENAI_DEPLOYMENT_NAME')
# Cognitive search resource (optional, only required for 'on your data' scenario)
cognitive_search_endpoint = os.getenv('COGNITIVE_SEARCH_ENDPOINT')
cognitive_search_api_key = os.getenv('COGNITIVE_SEARCH_API_KEY')
cognitive_search_index_name = os.getenv('COGNITIVE_SEARCH_INDEX_NAME')
# Customized ICE server (optional, only required for customized ICE server)
ice_server_url = os.getenv('ICE_SERVER_URL')
ice_server_url_remote = os.getenv('ICE_SERVER_URL_REMOTE')
ice_server_username = os.getenv('ICE_SERVER_USERNAME')
ice_server_password = os.getenv('ICE_SERVER_PASSWORD')

# Const variables
default_tts_voice = 'zh-CN-XiaoyuMultilingualNeural' # Default TTS voice
sentence_level_punctuations = [ '.', '?', '!', ':', ';', '。', '？', '！', '：', '；' ] # Punctuations that indicate the end of a sentence
enable_quick_reply = False # Enable quick reply for certain chat models which take longer time to respond
quick_replies = [ 'Let me take a look.', 'Let me check.', 'One moment, please.' ] # Quick reply reponses
oyd_doc_regex = re.compile(r'\[doc(\d+)\]') # Regex to match the OYD (on-your-data) document reference

# Global variables
client_contexts = {} # Client contexts
speech_token = None # Speech token
ice_token = None # ICE token

# The API route to get the speech token
@app.route("/api/getSpeechToken", methods=["GET"])
def getSpeechToken() -> Response:
    global speech_token
    speech_response_data = {
        "speech_token": speech_token,
        "speech_region": speech_region,
        "speech_private_endpoint": ""
    }        
    if speech_private_endpoint:
        speech_response_data['speech_private_endpoint'] = speech_private_endpoint

    return jsonify(speech_response_data), 200

# The API route to get the ICE token
@app.route("/api/getIceToken", methods=["GET"])
def getIceToken() -> Response:
    # Apply customized ICE server if provided
    if ice_server_url and ice_server_username and ice_server_password:
        custom_ice_token = json.dumps({
            'Urls': [ ice_server_url ],
            'Username': ice_server_username,
            'Password': ice_server_password
        })
        return Response(custom_ice_token, status=200)
    return Response(ice_token, status=200)


def to_bool(value):
    if isinstance(value, str):
        return value.lower() in ('true', 'yes', '1', 'on')
    return bool(value)

# The API route to connect the TTS avatar
@app.route("/api/connectAvatar", methods=["POST"])
def connectAvatar() -> Response:
    global client_contexts
    clientId = request.headers.get('ClientId')
    print("connectAvatar>>>>>", clientId)
    client_id = uuid.UUID(clientId)
    client_context = client_contexts[client_id]

    # Override default values with client provided values
    client_context['azure_openai_deployment_name'] = request.headers.get('AoaiDeploymentName') if request.headers.get('AoaiDeploymentName') else azure_openai_deployment_name
    client_context['cognitive_search_index_name'] = request.headers.get('CognitiveSearchIndexName') if request.headers.get('CognitiveSearchIndexName') else cognitive_search_index_name
    client_context['tts_voice'] = request.headers.get('TtsVoice') if request.headers.get('TtsVoice') else default_tts_voice
    client_context['custom_voice_endpoint_id'] = request.headers.get('CustomVoiceEndpointId')
    client_context['personal_voice_speaker_profile_id'] = request.headers.get('PersonalVoiceSpeakerProfileId')
    client_context['using_brain'] = request.headers.get('UsingBrain') 

    custom_voice_endpoint_id = client_context['custom_voice_endpoint_id']

    try:
        if speech_private_endpoint:
            speech_private_endpoint_wss = speech_private_endpoint.replace('https://', 'wss://')
            speech_config = speechsdk.SpeechConfig(subscription=speech_key, endpoint=f'{speech_private_endpoint_wss}/tts/cognitiveservices/websocket/v1?enableTalkingAvatar=true')
        else:
            speech_config = speechsdk.SpeechConfig(subscription=speech_key, endpoint=f'wss://{speech_region}.tts.speech.microsoft.com/cognitiveservices/websocket/v1?enableTalkingAvatar=true')

        if custom_voice_endpoint_id:
            speech_config.endpoint_id = custom_voice_endpoint_id


        # speech_config.set_property(PropertyId.Speech_LogFilename, "./speech_config_log.txt");

        client_context['speech_synthesizer'] = speechsdk.SpeechSynthesizer(speech_config=speech_config, audio_config=None)
        speech_synthesizer = client_context['speech_synthesizer']

        print("client_context", client_context)
        
        ice_token_obj = json.loads(ice_token)
        # Apply customized ICE server if provided
        if ice_server_url and ice_server_username and ice_server_password:
            ice_token_obj = {
                'Urls': [ ice_server_url_remote ] if ice_server_url_remote else [ ice_server_url ],
                'Username': ice_server_username,
                'Password': ice_server_password
            }
        local_sdp = request.data.decode('utf-8')        
        avatar_character = request.headers.get('AvatarCharacter')
        avatar_style = request.headers.get('AvatarStyle')
        background_color = '#FFFFFFFF' if request.headers.get('BackgroundColor') is None else request.headers.get('BackgroundColor')
        background_image_url = request.headers.get('BackgroundImageUrl')
        is_custom_avatar = request.headers.get('IsCustomAvatar')
        transparent_background = 'false' if request.headers.get('TransparentBackground') is None else request.headers.get('TransparentBackground')
        video_crop = 'false' if request.headers.get('VideoCrop') is None else request.headers.get('VideoCrop')
        avatar_config = {
            'synthesis': {
                'video': {
                    'protocol': {
                        'name': "WebRTC",
                        'webrtcConfig': {
                            'clientDescription': local_sdp,
                            'iceServers': [{
                                'urls': [ ice_token_obj['Urls'][0] ],
                                'username': ice_token_obj['Username'],
                                'credential': ice_token_obj['Password']
                            }]
                        },
                    },
                    'format':{
                        'crop':{
                            'topLeft':{
                                'x': 600 if video_crop.lower() == 'true' else 0,
                                'y': 0
                            },
                            'bottomRight':{
                                'x': 1320 if video_crop.lower() == 'true' else 1920,
                                'y': 1080
                            }
                        },
                        'bitrate': 1000000
                    },
                    'talkingAvatar': {
                        'customized': is_custom_avatar.lower() == 'true',
                        'character': avatar_character,
                        'style': avatar_style,
                        'background': {
                            'color': '#00000000' if transparent_background.lower() == 'true' else background_color,
                            'image': {
                                'url': background_image_url if transparent_background.lower() != 'true' else ''
                            }
                        }
                    }
                }
            }
        }
        
         # Log the speech_sythesis_result before setting it
        print("speech_synthesizer:", speech_synthesizer)
        connection = speechsdk.Connection.from_speech_synthesizer(speech_synthesizer)

         # Log the avatar_config before setting it
        print("Avatar config:", json.dumps(avatar_config, indent=2))
        connection.set_message_property('speech.config', 'context', json.dumps(avatar_config))

        speech_sythesis_result = speech_synthesizer.speak_text_async('hi').get()
        print(f'Result id for avatar connection: {speech_sythesis_result.result_id}')

         # Log the speech_sythesis_result before setting it
        print("speech_sythesis_result:", speech_sythesis_result)

        if speech_sythesis_result.reason == speechsdk.ResultReason.Canceled:
            cancellation_details = speech_sythesis_result.cancellation_details
            print(f"Speech synthesis canceled: {cancellation_details.reason}")
            if cancellation_details.reason == speechsdk.CancellationReason.Error:
                print(f"Error details: {cancellation_details.error_details}") 
                raise Exception(cancellation_details.error_details)
            
        turn_start_message = speech_synthesizer.properties.get_property_by_name('SpeechSDKInternal-ExtraTurnStartMessage')
        if turn_start_message:
            remoteSdp = json.loads(turn_start_message)['webrtc']['connectionString']            
            return Response(remoteSdp, status=200)
        else:
            raise Exception("Failed to get turn start message")

    except Exception as e:
        return Response(f"Result ID: {speech_sythesis_result.result_id}. Error message: {e}", status=400)

# The API route to speak a given SSML
@app.route("/api/speak", methods=["POST"])
def speak() -> Response:
    client_id = uuid.UUID(request.headers.get('ClientId'))
    try:
        ssml = request.data.decode('utf-8')
        result_id = speakSsml(ssml, client_id)
        return Response(result_id, status=200)
    except Exception as e:
        return Response(f"Speak failed. Error message: {e}", status=400)

# The API route to get the speaking status
@app.route("/api/fetchSpeakingStatus", methods=["GET"])
def getSpeakingStatus() -> Response:
    global client_contexts
    client_id = uuid.UUID(request.headers.get('ClientId'))
    # print("client_id", client_id)
    # print("client_contexts[client_id]", client_contexts[client_id])  
    # print("client_contexts[client_id]['is_speaking']", client_contexts[client_id]['is_speaking'])
    is_speaking = client_contexts[client_id]['is_speaking']
    last_speak_time = client_contexts[client_id]['last_speak_time']
    speaking_status = {
        'isSpeaking': is_speaking,
        'lastSpeakTime': last_speak_time.isoformat() if last_speak_time else None
    }
    return Response(json.dumps(speaking_status), status=200)

# The API route to stop avatar from speaking
@app.route("/api/stopSpeaking", methods=["POST"])
def stopSpeaking() -> Response:
    stopSpeakingInternal(uuid.UUID(request.headers.get('ClientId')))
    return Response('Speaking stopped.', status=200)

# The API route for chat
# It receives the user query and return the chat response.
# It returns response in stream, which yields the chat response in chunks.
@app.route("/api/chat", methods=["POST"])
def chat() -> Response:
    global client_contexts
    client_id = uuid.UUID(request.headers.get('ClientId'))
    client_context = client_contexts[client_id]
    chat_initiated = client_context['chat_initiated']

    request_data = json.loads(request.data.decode('utf-8'))
    brain_id = request_data['brainId']
    chat_id = request_data['chatId'] 

    if not brain_id and not chat_id and not chat_initiated :
        initializeChatContext(request_data['systemPrompt'], client_id)
        client_context['chat_initiated'] = True        

    user_query = request_data['userQuery'] 

    phrases_to_check = [
        "screen shot", "screenshot", "understand image", "understand screen shot", 
        "describe screenshot", "查看截图", "理解截图", "截图"
    ]

    print("user_query>>>>", user_query)

    if any(phrase in user_query.lower() for phrase in phrases_to_check):
        # Start the screenshot listener in a separate thread
        screenshot_thread = threading.Thread(target=start_screenshot_listener, args=(30, user_query, client_id))
        screenshot_thread.start()
        
        # Set a timer to stop the thread after 30 seconds
        timer = threading.Timer(30, stop_thread, args=(screenshot_thread,))
        timer.start()
        
        return Response("Screenshot listener started. Please take a screenshot within the next 30 seconds.", mimetype='text/plain', status=200)

    return Response(handleUserQuery(user_query, client_id, brain_id, chat_id), mimetype='text/plain', status=200)

# The API route to clear the chat history
@app.route("/api/chat/clearHistory", methods=["POST"])
def clearChatHistory() -> Response:
    global client_contexts
    client_id = uuid.UUID(request.headers.get('ClientId'))
    client_context = client_contexts[client_id]
    request_data = json.loads(request.data.decode('utf-8'))
    initializeChatContext(request_data['systemPrompt'], client_id)
    client_context['chat_initiated'] = True
    return Response('Chat history cleared.', status=200)

# The API route to disconnect the TTS avatar
@app.route("/api/disconnectAvatar", methods=["POST"])
def disconnectAvatar() -> Response:
    global client_contexts
    client_id = uuid.UUID(request.headers.get('ClientId'))
    client_context = client_contexts[client_id]
    speech_synthesizer = client_context['speech_synthesizer']
    try:
        connection = speechsdk.Connection.from_speech_synthesizer(speech_synthesizer)
        connection.close()
        return Response('Disconnected avatar', status=200)
    except:
        return Response(traceback.format_exc(), status=400)

# create a chat
@app.route("/api/createChat", methods=["POST"])
def createChat() -> Response:
    url = 'http://localhost:5050/chat/'

    headers = {
        'Authorization': 'Bearer bc392e7985a3eff0fbe521880092a630',
        'accept': 'application/json',
        'Content-Type': 'application/json'
    }

    # Get the chat name from the request data
    request_data = request.json
    chat_name = request_data.get('name', 'New Chat')  # Default to 'New Chat' if name is not provided

    data = {
        'name': chat_name
    }

    try:
        response = requests.post(url, headers=headers, json=data)
        response.raise_for_status()  # Raises an HTTPError for bad responses
        chat_data = response.json()        
        
        # Return the chat_data as a JSON response
        return jsonify(chat_data), 200
    
    except requests.RequestException as e:
        # Handle any errors that occurred during the request
        error_message = f"Error creating chat: {str(e)}"
        return jsonify({'error': error_message}), 500

@app.route("/api/brains", methods=["GET"])
def getBrains() -> Response:
    try:
        # API endpoint for fetching brains
        url = 'http://localhost:5050/brains/'
        
        # Headers for the request
        headers = {
            'Authorization': 'Bearer bc392e7985a3eff0fbe521880092a630',
            'accept': 'application/json'
        }
        
        # Make the GET request to fetch brains
        response = requests.get(url, headers=headers)
        response.raise_for_status()  # Raise an exception for bad status codes
        
        # Parse the JSON response
        brains_data = response.json()
        
        # Extract relevant information from each brain
        simplified_brains = [
            {
                'id': brain['id'],
                'name': brain['name'],
                'description': brain.get('description', '')
            }
            for brain in brains_data.get('brains', [])
        ]
        
        # Return the simplified brain data as a JSON response
        return jsonify(simplified_brains), 200
    
    except requests.RequestException as e:
        # Handle any errors that occurred during the request
        error_message = f"Error fetching brains: {str(e)}"
        return jsonify({'error': error_message}), 500

# Initialize the client by creating a client id and an initial context
@app.route("/api/initializeClient", methods=["GET"])
def initializeClient() -> Response:
    client_id = uuid.uuid4()
    client_contexts[client_id] = {
        'azure_openai_deployment_name': azure_openai_deployment_name, # Azure OpenAI deployment name
        'cognitive_search_index_name': cognitive_search_index_name, # Cognitive search index name
        'tts_voice': default_tts_voice, # TTS voice
        'custom_voice_endpoint_id': None, # Endpoint ID (deployment ID) for custom voice
        'personal_voice_speaker_profile_id': None, # Speaker profile ID for personal voice
        'speech_synthesizer': None, # Speech synthesizer for avatar
        'speech_token': None, # Speech token for client side authentication with speech service
        'ice_token': None, # ICE token for ICE/TURN/Relay server connection
        'chat_initiated': False, # Flag to indicate if the chat context is initiated
        'brain_id': None,
        'chat_id': None,
        'messages': [], # Chat messages (history)
        'data_sources': [], # Data sources for 'on your data' scenario
        'is_speaking': False, # Flag to indicate if the avatar is speaking
        'spoken_text_queue': [], # Queue to store the spoken text
        'speaking_thread': None, # The thread to speak the spoken text queue
        'last_speak_time': None # The last time the avatar spoke
    }
    print("initializeClient", client_id)
    return Response(str(client_id), status=200)

# Refresh the ICE token which being called
def refreshIceToken() -> None:
    global ice_token
    if speech_private_endpoint:
        ice_token = requests.get(f'{speech_private_endpoint}/tts/cognitiveservices/avatar/relay/token/v1', headers={'Ocp-Apim-Subscription-Key': speech_key}).text
    else:
        ice_token = requests.get(f'https://{speech_region}.tts.speech.microsoft.com/cognitiveservices/avatar/relay/token/v1', headers={'Ocp-Apim-Subscription-Key': speech_key}).text    

# Refresh the speech token every 9 minutes
def refreshSpeechToken() -> None:
    global speech_token
    while True:
        # Refresh the speech token every 9 minutes
        if speech_private_endpoint:
            credential = DefaultAzureCredential(managed_identity_client_id=user_assigned_managed_identity_client_id)
            token = credential.get_token('https://cognitiveservices.azure.com/.default')
            speech_token = f'aad#{speech_resource_url}#{token.token}'
        else:
            speech_token = requests.post(f'https://{speech_region}.api.cognitive.microsoft.com/sts/v1.0/issueToken', headers={'Ocp-Apim-Subscription-Key': speech_key}).text
        time.sleep(60 * 9)

# Initialize the chat context, e.g. chat history (messages), data sources, etc. For chat scenario.
def initializeChatContext(system_prompt: str, client_id: uuid.UUID) -> None:
    global client_contexts
    client_context = client_contexts[client_id]
    cognitive_search_index_name = client_context['cognitive_search_index_name']
    messages = client_context['messages']
    data_sources = client_context['data_sources']

    # Initialize data sources for 'on your data' scenario
    data_sources.clear()
    if cognitive_search_endpoint and cognitive_search_api_key and cognitive_search_index_name:
        # On-your-data scenario
        data_source = {
            'type': 'AzureCognitiveSearch',
            'parameters': {
                'endpoint': cognitive_search_endpoint,
                'key': cognitive_search_api_key,
                'indexName': cognitive_search_index_name,
                'semanticConfiguration': '',
                'queryType': 'simple',
                'fieldsMapping': {
                    'contentFieldsSeparator': '\n',
                    'contentFields': ['content'],
                    'filepathField': None,
                    'titleField': 'title',
                    'urlField': None
                },
                'inScope': True,
                'roleInformation': system_prompt
            }
        }
        data_sources.append(data_source)

    # Initialize messages
    messages.clear()
    if len(data_sources) == 0:
        system_message = {
            'role': 'system',
            'content': system_prompt
        }
        messages.append(system_message)


def handleImageQuery(user_query: str, base64_image: str, client_id: uuid.UUID):
    print("inside handleImageQuery", user_query, len(base64_image), client_id)

    global client_contexts
    client_context = client_contexts[client_id]
    messages = client_context['messages']
    is_speaking = client_context['is_speaking']

    # Stop previous speaking if there is any
    if is_speaking:
        stopSpeakingInternal(client_id)

    chat_message = {
        "role": "user",
        "content": [
            {
                "type": "text",
                "text": "What's in this image?"
            },
            {
                "type": "image_url",
                "image_url": {
                    "url": f"data:image/jpeg;base64,{base64_image}"
                }
            }
        ],
        "max_tokens": 800
    }

    messages.append(chat_message)

    try:
        url = f"{azure_openai_endpoint}/openai/deployments/{azure_openai_deployment_name}/chat/completions?api-version=2024-02-15-preview"
        body = json.dumps({
            'messages': messages,
            'stream': False
        })

        response = requests.post(url, headers={
            'api-key': azure_openai_api_key,
            'Content-Type': 'application/json'
        }, data=body)

        print("response", response.json())

        if not response.ok:
            raise Exception(f"Chat API response status: {response.status_code} {response.reason}")

        assistant_reply = response.json()['choices'][0]['message']['content']

        assistant_message = {
            'role': 'assistant',
            'content': assistant_reply
        }
        messages.append(assistant_message)

    except Exception as e:
        print(f"Error in handleImageQuery: {e}")
        yield f"An error occurred: {str(e)}"     

# Handle the user query and return the assistant reply. For chat scenario.
# The function is a generator, which yields the assistant reply in chunks.
def handleUserQuery(user_query: str, client_id: uuid.UUID, brain_id: str = None, chat_id: str = None):
    global client_contexts
    client_context = client_contexts[client_id]
    is_speaking = client_context['is_speaking']
    messages = client_context['messages']    

    # Stop previous speaking if there is any
    if is_speaking:
        stopSpeakingInternal(client_id)

    assistant_reply = ''    
    spoken_sentence = ''

    url = f'http://172.20.80.1:9999/query-stream'
    headers = {
        'accept': 'text/event-stream',
        'Authorization': 'Bearer bc392e7985a3eff0fbe521880092a630',
        'Content-Type': 'application/json'
    }
    data = json.dumps({
        "question": user_query,
        "n_results":5,
        "include_context":True
    })

    try:
        with requests.post(url, headers=headers, data=data, stream=True) as response:
            if not response.ok:
                raise Exception(f"HTTP error! status: {response.status_code}")
                
            buffer = ""
            metadata_received = False
            
            for chunk in response.iter_content(chunk_size=None):
                if not chunk:
                    break

                buffer += chunk.decode('utf-8')
                lines = buffer.split('\n')
                buffer = lines.pop()  # Keep incomplete line in buffer
                
                for line in lines:
                    if line.startswith('data: '):
                        try:
                            json_data = json.loads(line[6:])  # Remove 'data: ' prefix
                            
                            if json_data.get('type') == 'metadata':
                                if not metadata_received:
                                    assistant_reply = ''
                                    spoken_sentence = ''
                                    # Handle sources if needed (could be extended later)
                                    if 'sources' in json_data:
                                        print(f"Sources received: {json_data['sources']}")
                                    metadata_received = True
                                    
                            elif json_data.get('type') == 'content':
                                response_token = json_data.get('content', '')
                                
                                if response_token:
                                    # Log response_token here if need debug
                                    yield response_token # yield response token to client as display text
                                    assistant_reply += response_token  # build up the assistant message
                                    if response_token == '\n' or response_token == '\n\n':
                                        speakWithQueue(spoken_sentence.strip(), 0, client_id)
                                        spoken_sentence = ''
                                    else:
                                        response_token = response_token.replace('\n', '')
                                        spoken_sentence += response_token  # build up the spoken sentence
                                        if len(response_token) == 1 or len(response_token) == 2:
                                            for punctuation in sentence_level_punctuations:
                                                if response_token.startswith(punctuation):
                                                    speakWithQueue(spoken_sentence.strip(), 0, client_id)
                                                    spoken_sentence = ''
                                                    break
                                                    
                            elif json_data.get('type') == 'done':
                                # Stream is complete
                                break
                                
                            elif json_data.get('type') == 'error' or not json_data.get('success', True):
                                error_msg = json_data.get('error', 'Unknown error occurred')
                                raise Exception(f"API error: {error_msg}")
                                
                        except json.JSONDecodeError:
                            print('Error parsing JSON:', line[6:])

                    
    except Exception as e:
        print(f"Error occurred while parsing the response: {e}")
        yield f"Error: {str(e)}"        

    if spoken_sentence != '':
        speakWithQueue(spoken_sentence.strip(), 0, client_id)
        spoken_sentence = ''

    assistant_message = {
        'role': 'assistant',
        'content': assistant_reply
    }

    messages.append(assistant_message)
    

# Speak the given text. If there is already a speaking in progress, add the text to the queue. For chat scenario.
def speakWithQueue(text: str, ending_silence_ms: int, client_id: uuid.UUID) -> None:
    global client_contexts
    client_context = client_contexts[client_id]
    spoken_text_queue = client_context['spoken_text_queue']
    is_speaking = client_context['is_speaking']
    spoken_text_queue.append(text)
    if not is_speaking:
        def speakThread():
            nonlocal client_context
            nonlocal spoken_text_queue
            nonlocal ending_silence_ms
            tts_voice = client_context['tts_voice']
            personal_voice_speaker_profile_id = client_context['personal_voice_speaker_profile_id']
            client_context['is_speaking'] = True
            while len(spoken_text_queue) > 0:
                text = spoken_text_queue.pop(0)
                speakText(text, tts_voice, personal_voice_speaker_profile_id, ending_silence_ms, client_id)
                client_context['last_speak_time'] = datetime.datetime.now(pytz.UTC)
            client_context['is_speaking'] = False
        client_context['speaking_thread'] = threading.Thread(target=speakThread)
        client_context['speaking_thread'].start()

def clean_text_for_tts(text: str) -> str:
    # Remove emojis
    text = remove_emojis(text)

    # Remove Markdown-style formatting
    text = re.sub(r'\*\*(.*?)\*\*', r'\1', text, flags=re.MULTILINE)  # Remove bold formatting
    text = re.sub(r'\*(.*?)\*', r'\1', text, flags=re.MULTILINE)      # Remove italic formatting
    text = re.sub(r'^#{1,4}\s*', '', text, flags=re.MULTILINE)  # Remove headings

    # Replace certain punctuation with pauses
    text = text.replace(':', ' ')
    text = text.replace(';', ' ')
    
    # Remove excessive punctuation
    text = re.sub(r'([!?,.])\1+', r'\1', text)

    # Add spaces after remaining punctuation for better speech pacing
    text = re.sub(r'([!?,.])', r'\1 ', text)

    return text.strip()

def remove_emojis(text: str) -> str:
    emoji_pattern = re.compile(r'[^\p{L}\p{N}\p{P}\p{Z}]', flags=re.UNICODE)
    return emoji_pattern.sub(r'', text)

# Speak the given text.
def speakText(text: str, voice: str, speaker_profile_id: str, ending_silence_ms: int, client_id: uuid.UUID) -> str:
    cleaned_text = clean_text_for_tts(text)
    print(cleaned_text)
    ssml = f"""<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xmlns:mstts='http://www.w3.org/2001/mstts' xml:lang='en-US'>
                 <voice name='{voice}'>
                     <mstts:ttsembedding speakerProfileId='{speaker_profile_id}'>
                         <mstts:leadingsilence-exact value='0'/>
                         {html.escape(cleaned_text)}
                     </mstts:ttsembedding>
                 </voice>
               </speak>"""
    if ending_silence_ms > 0:
        ssml = f"""<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xmlns:mstts='http://www.w3.org/2001/mstts' xml:lang='en-US'>
                     <voice name='{voice}'>
                         <mstts:ttsembedding speakerProfileId='{speaker_profile_id}'>
                             <mstts:leadingsilence-exact value='0'/>
                             {html.escape(cleaned_text)}
                             <break time='{ending_silence_ms}ms' />
                         </mstts:ttsembedding>
                     </voice>
                   </speak>"""
    return speakSsml(ssml, client_id)

# Speak the given ssml with speech sdk
def speakSsml(ssml: str, client_id: uuid.UUID) -> str:
    global client_contexts
    speech_synthesizer = client_contexts[client_id]['speech_synthesizer']
    speech_sythesis_result = speech_synthesizer.speak_ssml_async(ssml).get()
    if speech_sythesis_result.reason == speechsdk.ResultReason.Canceled:
        cancellation_details = speech_sythesis_result.cancellation_details
        print(f"Speech synthesis canceled: {cancellation_details.reason}")
        if cancellation_details.reason == speechsdk.CancellationReason.Error:
            print(f"Result ID: {speech_sythesis_result.result_id}. Error details: {cancellation_details.error_details}")
            raise Exception(cancellation_details.error_details)
    return speech_sythesis_result.result_id

# Stop speaking internal function
def stopSpeakingInternal(client_id: uuid.UUID) -> None:
    global client_contexts
    client_context = client_contexts[client_id]
    speech_synthesizer = client_context['speech_synthesizer']
    spoken_text_queue = client_context['spoken_text_queue']
    spoken_text_queue.clear()
    try:
        connection = speechsdk.Connection.from_speech_synthesizer(speech_synthesizer)
        connection.send_message_async('synthesis.control', '{"action":"stop"}').get()
    except:
        print("Sending message through connection object is not yet supported by current Speech SDK.")

# Function to encode the image
def encode_image(image_path):
    with open(image_path, "rb") as image_file:
        return base64.b64encode(image_file.read()).decode('utf-8')
    
class ScreenshotHandler(FileSystemEventHandler):
    def __init__(self, duration, user_query, client_id):
        self.start_time = time.time()
        self.duration = duration
        self.user_query = user_query
        self.client_id = client_id

    def on_created(self, event):
        if time.time() - self.start_time > self.duration:
            return
        if self.is_screenshot(event.src_path):
            print(f"Screenshot detected: {event.src_path}")
            self.wait_for_rename_and_process(event.src_path)

    def is_screenshot(self, path):
        return path.lower().endswith(('.png', '.jpg', '.jpeg')) and 'screenshot' in path.lower()

    def wait_for_rename_and_process(self, initial_path):
        directory = os.path.dirname(initial_path)
        filename = os.path.basename(initial_path)
        renamed_filename = filename.lstrip('.')
        renamed_path = os.path.join(directory, renamed_filename)

        max_attempts = 20
        for _ in range(max_attempts):
            if os.path.exists(renamed_path):
                print(f"Processing renamed screenshot: {renamed_path}")
                return process_screenshot(renamed_path, self.user_query, self.client_id)
            time.sleep(0.5)
        print(f"Failed to find renamed screenshot: {renamed_path}")
        return Response("Failed to process screenshot.", mimetype='text/plain', status=500)

def start_screenshot_listener(duration=30, user_query="What's in this image?", client_id=None, screenshot_dir="/Users/seabookchen/Desktop"):
    print("start_screenshot_listener")
    event_handler = ScreenshotHandler(duration, user_query, client_id)
    observer = Observer()
    observer.schedule(event_handler, os.path.expanduser(screenshot_dir), recursive=False)
    observer.start()
    print("observer.start()")
    
    start_time = time.time()
    try:
        while time.time() - start_time < duration:
            time.sleep(1)
    finally:
        observer.stop()
        observer.join()
    print("Screenshot listener stopped")

def stop_thread(thread):
    thread.join(timeout=0.5)
    if thread.is_alive():
        print("Force stopping thread")
        # This is a bit harsh, but it's a way to forcefully stop a thread
        raise SystemExit


def process_screenshot(screenshot_path, user_query, client_id):

    print(f"Starting process_screenshot with path: {screenshot_path}")

    if not os.path.exists(screenshot_path):
        print(f"File does not exist: {screenshot_path}")
    elif not os.access(screenshot_path, os.R_OK):
        print(f"Permission denied: {screenshot_path}")
    else:
        try:
            time.sleep(1)  # Give a little more time for the file to be fully written            
            with open(screenshot_path, 'rb') as image_file:
                base64_image = base64.b64encode(image_file.read()).decode('utf-8')
                print("Image successfully encoded to base64")               

            print(f"Calling handleImageQuery with user_query: {user_query}")
            response_generator = handleImageQuery(user_query, base64_image, client_id)
            response_text = "".join(list(response_generator))
            print(f"handleImageQuery completed successfully")
            return Response(response_text, mimetype='text/plain', status=200)
        except PermissionError as e:
            print(f"Permission error: {e}")
        except Exception as e:
            print(f"Unexpected error in process_screenshot: {e}")
    
    return Response("Failed to process screenshot.", mimetype='text/plain', status=500)

# Start the speech token refresh thread
speechTokenRefereshThread = threading.Thread(target=refreshSpeechToken)
speechTokenRefereshThread.daemon = True
speechTokenRefereshThread.start()

# Fetch ICE token at startup
refreshIceToken()
