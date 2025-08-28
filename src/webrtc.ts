import AppConfig from "./config";

export interface AvatarServiceConfig {
    avatarCharacter: string;
    avatarStyle: string;
    backgroundImageUrl: string;
    transparentBackground: boolean;
    videoCrop: boolean;
    isCustomAvatar: boolean;
    azureOpenAIDeploymentName?: string;
    enableOyd: boolean;
    azureCogSearchIndexName?: string;
    ttsVoice?: string;
    customVoiceEndpointId?: string;
    personalVoiceSpeakerProfileID?: string;    
  }


  export const setupWebRTC = (iceServerUrl: string, iceServerUsername: any, iceServerCredential: any, clientId: string, config: AvatarServiceConfig): RTCPeerConnection => {

    // Create WebRTC peer connection
    let peerConnection = new RTCPeerConnection({
        iceServers: [{
            urls: [ iceServerUrl ],
            username: iceServerUsername,
            credential: iceServerCredential
        }],
        iceTransportPolicy: 'relay'
    })

    // Make necessary update to the web page when the connection state changes
    peerConnection.oniceconnectionstatechange = () => {
        console.log("WebRTC status: " + peerConnection.iceConnectionState)
        if (peerConnection.iceConnectionState === 'disconnected') {
          console.log("WebRTC status: " + peerConnection.iceConnectionState)
        }

        console.log("WebRTC status: " + peerConnection.iceConnectionState)
    }

    // Offer to receive 1 audio, and 1 video track
    peerConnection.addTransceiver('video', { direction: 'sendrecv' })
    peerConnection.addTransceiver('audio', { direction: 'sendrecv' })

    // Connect to avatar service when ICE candidates gathering is done
    let iceGatheringDone = false

    peerConnection.onicecandidate = e => {
        if (!e.candidate && !iceGatheringDone) {
            iceGatheringDone = true
            connectToAvatarService(peerConnection, clientId, config)
        }
    }

    peerConnection.createOffer().then(sdp => {
        peerConnection.setLocalDescription(sdp).then(() => { setTimeout(() => {
            if (!iceGatheringDone) {
                iceGatheringDone = true
                connectToAvatarService(peerConnection, clientId, config)
            }
        }, 5000) })
    })

    return peerConnection
}

export async function connectToAvatarService(peerConnection: RTCPeerConnection, clientId: string, config: AvatarServiceConfig): Promise<void> {
    console.log("clientId", clientId);
    const localSdp = btoa(JSON.stringify(peerConnection.localDescription));
    
    const headers: Record<string, string> = {
      'ClientId': clientId,
      'AvatarCharacter': config.avatarCharacter,
      'AvatarStyle': config.avatarStyle,
      'BackgroundImageUrl': config.backgroundImageUrl,
      'TransparentBackground': config.transparentBackground.toString(),
      'VideoCrop': config.videoCrop.toString(),
      'IsCustomAvatar': config.isCustomAvatar.toString()
    };
  
    if (config.azureOpenAIDeploymentName) {
      headers['AoaiDeploymentName'] = config.azureOpenAIDeploymentName;
    }
  
    if (config.enableOyd && config.azureCogSearchIndexName) {
      headers['CognitiveSearchIndexName'] = config.azureCogSearchIndexName;
    }
  
    if (config.ttsVoice) {
      headers['TtsVoice'] = config.ttsVoice;
    }
  
    if (config.customVoiceEndpointId) {
      headers['CustomVoiceEndpointId'] = config.customVoiceEndpointId;
    }
  
    if (config.personalVoiceSpeakerProfileID) {
      headers['PersonalVoiceSpeakerProfileId'] = config.personalVoiceSpeakerProfileID;
    }
  
    const response = await fetch(`${AppConfig.apiBaseUrl}/api/connectAvatar`, {
      method: 'POST',
      headers: headers,
      body: localSdp
    });
  
    if (!response.ok) {
      throw new Error(`Failed connecting to the Avatar service: ${response.status} ${response.statusText}`);
    }
  
    const remoteSdpText = await response.text();    
    const remoteSdp = JSON.parse(atob(remoteSdpText));    
    await peerConnection.setRemoteDescription(new RTCSessionDescription(remoteSdp));


  }