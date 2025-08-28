// components/ChatConfiguration.tsx
import React, { useEffect, useRef, useState } from 'react';
import predefinedPromptsJSON from './predefinedPrompts.ts';
import AppConfig from '../config';

interface Brain {
  id: string;
  name: string;
  description: string;
}

interface PromptOption {
  key: string;
  name: string;
  content: string;
  type: 'prompt' | 'brain';
}

interface ChatConfigurationProps {
  config: {
    azureOpenAIDeploymentName: string;
    systemPrompt: string;
    enableOnYourData: boolean;
    cognitiveSearchIndexName: string;
    brainId?: string;
    chatId?: string; // Add this line
  };
  setConfig: React.Dispatch<React.SetStateAction<any>>;
}

const ChatConfiguration: React.FC<ChatConfigurationProps> = ({ config, setConfig }) => {
  const systemPromptRef = useRef<HTMLTextAreaElement>(null);
  const [promptOptions, setPromptOptions] = useState<PromptOption[]>([]);
  const [brains, setBrains] = useState<Brain[]>([]);

  useEffect(() => {
    const fetchBrains = async () => {
      try {
        const response = await fetch(`${AppConfig.apiBaseUrl}/api/brains`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        if (!response.ok) {
          throw new Error('Failed to fetch brains');
        }
        const data = await response.json();
        setBrains(data.map((brain: any) => ({
          id: brain.id,
          name: brain.name,
          description: brain.description || ''
        })));
      } catch (error) {
        console.error('Error fetching brains:', error);
      }
    };
  
    fetchBrains();
  }, []);

  useEffect(() => {
    const predefinedPrompts = Object.entries(predefinedPromptsJSON).map(([key, prompt]) => ({
      key,
      name: key,
      content: prompt.content,
      type: 'prompt' as const,
    }));

    const brainOptions = brains.map(brain => ({
      key: brain.id,
      name: brain.name,
      content: brain.description,
      type: 'brain' as const,
    }));

    setPromptOptions([...predefinedPrompts, ...brainOptions]);
  }, [brains]);

  useEffect(() => {
    if (systemPromptRef.current) {
      systemPromptRef.current.focus();
      // Move cursor to the end of the text
      const length = systemPromptRef.current.value.length;
      systemPromptRef.current.setSelectionRange(length, length);
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setConfig((prevConfig: ChatConfigurationProps['config']) => ({
      ...prevConfig,
      [name]: value,
    }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setConfig((prevConfig: any) => ({ ...prevConfig, [name]: checked }));
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { value } = e.target;
    const selectedOption = promptOptions.find(option => option.key === value);
    if (selectedOption) {
      setConfig((prevConfig: ChatConfigurationProps['config']) => ({
        ...prevConfig,
        systemPrompt: selectedOption.content,
        brainId: selectedOption.type === 'brain' ? selectedOption.key : '',
      }));
    }
  };

  return (
    <div className="bg-white p-4 rounded shadow">
      <h2 className="text-lg font-semibold mb-2">Chat Configuration</h2>
      <div className="space-y-2">
        <div>
          <label htmlFor="azureOpenAIDeploymentName" className="block text-sm font-medium text-gray-700">AI Model Name</label>
          <input
            type="text"
            id="azureOpenAIDeploymentName"
            name="azureOpenAIDeploymentName"
            value={config.azureOpenAIDeploymentName}
            onChange={handleInputChange}
            placeholder="gpt-4o"
            className="mt-1 p-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
          />
        </div>
        <div>
          <label htmlFor="predefinedPrompt" className="block text-sm font-medium text-gray-700">Pre-defined System Prompt / Brains</label>
          <select
            id="predefinedPrompt"
            name="predefinedPrompt"
            onChange={handleSelectChange}
            value={config.brainId || ''}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            <option value="">Select a pre-defined prompt or brain</option>
            <optgroup label="Pre-defined Prompts">
              {promptOptions.filter(option => option.type === 'prompt').map((option) => (
                <option key={option.key} value={option.key}>
                  {option.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Brains">
              {promptOptions.filter(option => option.type === 'brain').map((option) => (
                <option key={option.key} value={option.key}>
                  {option.name}
                </option>
              ))}
            </optgroup>
          </select>
        </div>
        <div>
          <label htmlFor="systemPrompt" className="block text-sm font-medium text-gray-700">System Prompt</label>
          <textarea
            id="systemPrompt"
            name="systemPrompt"
            value={config.systemPrompt}
            onChange={handleInputChange}
            rows={4}
            ref={systemPromptRef}
            placeholder="Enter system prompt here..."
            className="mt-1 p-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
          />
        </div>
        <div className="flex items-center">
          <input
            type="checkbox"
            id="enableOnYourData"
            name="enableOnYourData"
            checked={config.enableOnYourData}
            onChange={handleCheckboxChange}
            className="h-4 w-4 text-blue-600 border-gray-300 rounded"
          />
          <label htmlFor="enableOnYourData" className="ml-2 block text-sm text-gray-900">Enable On Your Data</label>
        </div>
        {config.enableOnYourData && (
          <div>
            <label htmlFor="cognitiveSearchIndexName" className="block text-sm font-medium text-gray-700">Cognitive Search Index Name</label>
            <input
              type="text"
              id="cognitiveSearchIndexName"
              name="cognitiveSearchIndexName"
              value={config.cognitiveSearchIndexName}
              onChange={handleInputChange}
              className="mt-1 p-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatConfiguration;