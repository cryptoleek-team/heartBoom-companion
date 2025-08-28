// components/AvatarConfiguration.tsx
import React from 'react';

interface AvatarConfigurationProps {
  config: {
    character: string;
    style: string;
    customAvatar: boolean;
    backgroundImageUrl: string;
    transparentBackground: boolean;
    videoCrop: boolean;
    autoReconnect: boolean;
    useLocalVideoForIdle: boolean;
  };
  setConfig: React.Dispatch<React.SetStateAction<any>>;
}

const generateThumbnailUrl = (character: string, style: string): string => {
  return `/assets/avatar/${character.toLowerCase()}-${style.toLowerCase()}-thumbnail.png`;
};

const generateThumbnails = (character: string, styles: string[]): { [key: string]: string } => {
  return styles.reduce((acc, style) => {
    acc[style] = generateThumbnailUrl(character, style);
    return acc;
  }, {} as { [key: string]: string });
};

interface AvatarOption {
  character: string;
  styles: string[];
  thumbnails: { [key: string]: string };
}

const avatarOptions: AvatarOption[] = [
  {
    character: "Harry",
    styles: ["business", "casual", "youthful"],
    get thumbnails() { return generateThumbnails(this.character, this.styles); },
  },
  {
    character: "Jeff",
    styles: ["business", "formal"],
    get thumbnails() { return generateThumbnails(this.character, this.styles); },
  },
  {
    character: "Lisa",
    styles: ["casual-sitting", "graceful-sitting", "graceful-standing", "technical-sitting", "technical-standing"],
    get thumbnails() { return generateThumbnails(this.character, this.styles); },
  },
  {
    character: "Lori",
    styles: ["casual", "formal", "graceful"],
    get thumbnails() { return generateThumbnails(this.character, this.styles); },
  },
  {
    character: "Max",
    styles: ["business", "casual", "formal"],
    get thumbnails() { return generateThumbnails(this.character, this.styles); },
  },
  {
    character: "Meg",
    styles: ["business", "casual", "formal"],
    get thumbnails() { return generateThumbnails(this.character, this.styles); },
  },
];

const AvatarConfiguration: React.FC<AvatarConfigurationProps> = ({ config, setConfig }) => {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setConfig((prevConfig: any) => ({ ...prevConfig, [name]: value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setConfig((prevConfig: any) => ({ ...prevConfig, [name]: checked }));
  };

  const handleCharacterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const character = e.target.value;
    const avatarOption = avatarOptions.find(option => option.character === character);
    if (avatarOption) {
      setConfig((prevConfig: any) => ({
        ...prevConfig,
        character,
        style: avatarOption.styles[0], // Set to first available style
      }));
    }
  };

  const handleStyleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const style = e.target.value;
    setConfig((prevConfig: any) => ({ ...prevConfig, style }));
  };

  const thumbnailUrl = generateThumbnailUrl(config.character, config.style);

  return (
    <div className="bg-white p-4 rounded shadow">
      <h2 className="text-lg font-semibold mb-2">Avatar Configuration</h2>
      <div className="space-y-4">
        <div className="flex justify-center">
          <img
            src={thumbnailUrl}
            alt={`${config.character} ${config.style}`}
            className="w-48 h-48 object-cover rounded-lg shadow-md"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Avatar Character</label>
          <select
            value={config.character}
            onChange={handleCharacterChange}
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
          >
            {avatarOptions.map((option) => (
              <option key={option.character} value={option.character}>
                {option.character}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Avatar Style</label>
          <select
            value={config.style}
            onChange={handleStyleChange}
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
          >
            {avatarOptions.find((option) => option.character === config.character)?.styles.map((style) => (
              <option key={style} value={style}>
                {style}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Background Image URL</label>
          <input
            type="text"
            name="backgroundImageUrl"
            value={config.backgroundImageUrl}
            onChange={handleInputChange}
            className="mt-1 p-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
          />
        </div>
        <div>
          <label className="flex items-center">
            <input
              type="checkbox"
              name="customAvatar"
              checked={config.customAvatar}
              onChange={handleCheckboxChange}
              className="mr-2"
            />
            Custom Avatar
          </label>
        </div>
        <div>
          <label className="flex items-center">
            <input
              type="checkbox"
              name="transparentBackground"
              checked={config.transparentBackground}
              onChange={handleCheckboxChange}
              className="mr-2"
            />
            Transparent Background
          </label>
        </div>
        <div>
          <label className="flex items-center">
            <input
              type="checkbox"
              name="videoCrop"
              checked={config.videoCrop}
              onChange={handleCheckboxChange}
              className="mr-2"
            />
            Video Crop
          </label>
        </div>
        <div>
          <label className="flex items-center">
            <input
              type="checkbox"
              name="autoReconnect"
              checked={config.autoReconnect}
              onChange={handleCheckboxChange}
              className="mr-2"
            />
            Auto Reconnect
          </label>
        </div>
        <div>
          <label className="flex items-center">
            <input
              type="checkbox"
              name="useLocalVideoForIdle"
              checked={config.useLocalVideoForIdle}
              onChange={handleCheckboxChange}
              className="mr-2"
            />
            Use Local Video for Idle
          </label>
        </div>
      </div>
    </div>
  );
};

export default AvatarConfiguration;