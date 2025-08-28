import { useState, useCallback, useEffect } from 'react';
import AppConfig from '../config';

export const useChat = (azureOpenAIDeploymentName: string, systemPrompt: string, brainId: string, chatId: string) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentChatId, setCurrentChatId] = useState(chatId);

  useEffect(() => {
    setCurrentChatId(chatId);
  }, [chatId]);

  const sendMessage = useCallback(async (
    userQuery: string, 
    clientId: string,
    onChunkReceived: (chunk: string) => void
  ) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${AppConfig.apiBaseUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'ClientId': clientId,          
          'AzureOpenAIDeploymentName': azureOpenAIDeploymentName,
          'Content-Type': 'text/plain'
        },
        body: JSON.stringify({
          userQuery,
          systemPrompt,
          brainId,
          chatId: currentChatId
        })
      });

      if (!response.ok) {
        throw new Error(`Chat API response status: ${response.status} ${response.statusText}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Failed to get response reader');
      }

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunkString = new TextDecoder().decode(value, { stream: true });
        onChunkReceived(chunkString);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [azureOpenAIDeploymentName, systemPrompt, currentChatId]);

  return { sendMessage, isLoading, error, setCurrentChatId };
};