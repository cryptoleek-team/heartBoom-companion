import json
import requests
import re

data = json.dumps({
    "question": "晚上哪里可以唱KTV",
    "brain_id": "d0cb2209-d9f1-42b0-969a-bcfd2a818b33"
})

url = 'http://localhost:5050/chat/2d54c425-1b8f-4579-acfb-c48c22ecf3d0/question/stream'
params = {'brain_id': 'd0cb2209-d9f1-42b0-969a-bcfd2a818b33'}
headers = {
    'accept': 'text/event-stream',
    'Authorization': 'Bearer bc392e7985a3eff0fbe521880092a630',
    'Content-Type': 'application/json'
}

oyd_doc_regex = re.compile(r'\[doc\d+\]')

formatted_response = {
    "question": json.loads(data)["question"],
    "answers": [{"answer": ""}],
    "sentences": []
}

try:
    with requests.post(url, params=params, headers=headers, data=data, stream=True) as response:
        iterator = response.iter_content(chunk_size=None)
        chunk_string = ""
        sentence = ""
        for chunk in iterator:
            if not chunk:
                break

            chunk_string = chunk.decode()

            if chunk_string.startswith('data: '):
                try:
                    json_data = json.loads(chunk_string[6:])  # Remove 'data: ' prefix
                    if 'assistant' in json_data:
                        assistant_value = json_data['assistant']
                        sentence += assistant_value
                        formatted_response["answers"][0]["answer"] += assistant_value
                        if sentence.endswith('\n') or sentence.endswith('[DONE]\n') or sentence.endswith('\n\n'):
                            sentence = sentence.replace('\n', '')
                            if sentence:
                                formatted_response["sentences"].append(sentence)
                                print('Received sentence:', sentence)
                            sentence = ""                                                                                            
                except json.JSONDecodeError:
                    print('Error parsing JSON:', chunk_string[6:])

    print('Stream ended. Final formatted response:')
    print(json.dumps(formatted_response, indent=2, ensure_ascii=False))

except requests.RequestException as e:
    print('Error:', e)