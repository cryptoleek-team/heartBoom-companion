# Talking Avatar React Application

This project is a React-based application that implements a talking avatar using Azure Cognitive Services and WebRTC. It allows users to interact with an AI-powered avatar through speech and text, with configurable appearance and behavior.

## Features

- Configurable avatar appearance and style
- Speech-to-text and text-to-speech capabilities
- Real-time avatar animation using WebRTC
- Chat interface with message history
- Dark mode support
- Customizable system prompts for different avatar personalities
- Support for multiple languages
- Background voice activation

## Prerequisites

- Node.js (version 14 or higher)
- npm (version 6 or higher)
- Azure account with the following services set up:
  - Azure Cognitive Services (Speech Services)
  - Azure OpenAI (for chat functionality)
  - Azure Cognitive Search (optional, for "on your data" feature)

## Installation

1. Clone the repository:
  ```
   https://github.com/cryptoleek-team/ms-talkingavatar.git
   cd ms-talkingavatar
  ```

2. Install dependencies:
  ```
   npm install
  ```

3. Create a `.env` file in the root directory and add the following environment variables:
  ```
    REACT_APP_API_BASE_URL=http://localhost:5555
    SPEECH_REGION=southeastasia
    SPEECH_KEY=
    SPEECH_PRIVATE_ENDPOINT=
    SPEECH_RESOURCE_URL=resourceGroups/basic/providers/Microsoft.CognitiveServices/accounts/speaking-avatar
    USER_ASSIGNED_MANAGED_IDENTITY_CLIENT_ID=
    AZURE_OPENAI_ENDPOINT=
    AZURE_OPENAI_API_KEY=
    AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4o
    COGNITIVE_SEARCH_ENDPOINT=
    COGNITIVE_SEARCH_API_KEY=
    COGNITIVE_SEARCH_INDEX_NAME=
    VITE_START_TALKING_PHRASES=hi honey, 小爱同学, 小爱小爱, 老婆老婆, 小宝贝, 宝贝宝贝
    VITE_STOP_TALKING_PHRASES=bye bye, good bye, shut up, 给我滚, 给我消失, 再见美人
  ```

   Add any other necessary environment variables for Azure services.

4. Start the FE dev server:
  ```
    npm run dev
  ```
5. Start the BE dev server:
  ```
      python -m flask run -h 0.0.0.0 -p 5555
  ```

## Configuration

The application allows for extensive configuration of the avatar, speech, and chat settings. You can modify these settings in the `src/avatar-config.json` file or through the user interface.

## Usage

1. Open the application in a web browser.
2. Use the configuration panel to set up the avatar's appearance, voice, and chat behavior.
3. Start a conversation by clicking the microphone button or typing in the chat interface.
4. The avatar will respond using the configured voice and animation settings.

## Project Structure

- `src/`: Contains the main source code
  - `components/`: React components for the UI
  - `hooks/`: Custom React hooks for various functionalities
  - `App.tsx`: Main application component
  - `config.ts`: Application configuration
  - `webrtc.ts`: WebRTC setup and connection logic

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License.