# Ambient Environment Setup Guide

## Overview

The ambient environment system creates a therapeutic atmosphere with gentle background music, nature sounds, and calming visuals to enhance the empathetic AI companion experience.

## Features

### 🌊 **5 Therapeutic Environments**

1. **Calm Ocean** - Gentle waves with peaceful blue waters
2. **Rainy Night** - Soft rain sounds with cozy nighttime atmosphere
3. **Forest Sunrise** - Peaceful forest with morning birds and gentle light
4. **Cozy Fireplace** - Warm fireplace with gentle crackling sounds
5. **Zen Garden** - Minimalist and peaceful with soft meditation sounds

### 🎵 **Audio Components**
- **Ambient Sounds**: Nature sounds, rain, waves, crackling fire
- **Background Music**: Gentle instrumental music for relaxation
- **Independent Volume Controls**: Separate controls for ambient sounds and music

### 🎨 **Visual Components**
- **Background Videos**: Looping ambient videos (optional)
- **Background Images**: Static ambient images (fallback)
- **Animated Overlays**: Subtle visual effects matching the theme

## File Structure Setup

### Required Directory Structure
```
public/
└── ambient/
    ├── sounds/
    │   ├── ocean-waves-gentle.mp3
    │   ├── rain-gentle.mp3
    │   ├── forest-birds.mp3
    │   ├── fireplace-crackling.mp3
    │   └── zen-bells.mp3
    ├── music/
    │   ├── ocean-meditation.mp3
    │   ├── rain-piano.mp3
    │   ├── nature-harmony.mp3
    │   ├── warm-acoustic.mp3
    │   └── meditation-flute.mp3
    ├── videos/ (optional)
    │   ├── ocean-waves.mp4
    │   ├── rain-window.mp4
    │   ├── forest-sunrise.mp4
    │   └── fireplace.mp4
    └── images/
        └── zen-garden.jpg
```

## Quick Setup - Free Resources

### 🎵 **Ambient Sounds** (Essential)
Download these free ambient sounds:

1. **Ocean Waves**: 
   - Search "gentle ocean waves" on Freesound.org
   - Recommended: 10-30 minute loops
   - Format: MP3, 128kbps minimum

2. **Rain Sounds**:
   - Search "gentle rain" or "soft rain" 
   - Avoid thunder or heavy rain
   - Format: MP3, seamless loop

3. **Forest Birds**:
   - Search "forest ambience" or "birds chirping"
   - Morning forest sounds work best
   - Format: MP3, 15-30 minute loop

4. **Fireplace**:
   - Search "fireplace crackling" 
   - Avoid popping sounds that might startle
   - Format: MP3, seamless loop

5. **Zen Bells**:
   - Search "meditation bells" or "tibetan bells"
   - Soft, occasional chimes work best
   - Format: MP3

### 🎼 **Background Music** (Optional but Recommended)

1. **Ocean Meditation**: 
   - Soft piano or ambient synths
   - Peaceful, flowing melodies
   - 440Hz tuning recommended

2. **Rain Piano**:
   - Gentle piano compositions
   - Melancholic but hopeful tone
   - Minimal, spacious arrangements

3. **Nature Harmony**:
   - Acoustic guitar or flute
   - Natural, organic feel
   - Major keys for positivity

4. **Warm Acoustic**:
   - Guitar fingerpicking patterns
   - Warm, intimate sound
   - Folk/indie acoustic style

5. **Meditation Flute**:
   - Native flute or bamboo flute
   - Simple, repetitive melodies
   - Spiritual, centering quality

### 🎬 **Background Videos** (Optional Enhancement)

- **Ocean Waves**: Gentle waves, blue/teal colors, 1-5 minute loops
- **Rain Window**: Rain on window, cozy indoor view, warm lighting
- **Forest Sunrise**: Peaceful forest, golden hour lighting, slow movement
- **Fireplace**: Close-up of flames, warm orange/red colors, hypnotic movement

## Free Resource Websites

### Audio
- **Freesound.org** - High-quality ambient sounds (CC licenses)
- **Pixabay.com/sound-effects** - Free ambient sounds and music
- **Mixkit.co** - Free music and sound effects
- **Bensound.com** - Royalty-free music (free with attribution)
- **Incompetech.com** - Kevin MacLeod's extensive music library

### Video
- **Pixabay.com/videos** - Free ambient videos
- **Pexels.com/videos** - High-quality free videos
- **Coverr.co** - Beautiful free videos for websites
- **Videvo.net** - Free stock videos

### Images
- **Unsplash.com** - High-resolution photos
- **Pexels.com** - Free stock photos
- **Pixabay.com/images** - Free images and photos

## Audio Specifications

### Recommended Format Settings
- **File Format**: MP3 (best compatibility)
- **Bitrate**: 128kbps minimum, 192kbps preferred
- **Sample Rate**: 44.1kHz
- **Duration**: 15-30 minutes for seamless looping
- **Volume**: Normalized to -12dB to -18dB (prevents clipping)

### Looping Requirements
- Files should loop seamlessly without clicks or gaps
- Use audio editing software to create perfect loops
- Test loops before adding to the system

## File Naming Convention

**Sounds**: Use descriptive names matching the code
- `ocean-waves-gentle.mp3`
- `rain-gentle.mp3`
- `forest-birds.mp3`
- `fireplace-crackling.mp3`
- `zen-bells.mp3`

**Music**: Match the therapeutic purpose
- `ocean-meditation.mp3`
- `rain-piano.mp3`
- `nature-harmony.mp3`
- `warm-acoustic.mp3`
- `meditation-flute.mp3`

## Usage Instructions

### Basic Usage
1. Use the ambient controls in the top-right corner
2. Toggle the system on/off
3. Choose your preferred environment
4. Adjust volume levels independently

### Therapeutic Mode
- Click "🌊 Therapeutic Mode" for optimal empathetic companion settings
- Automatically enables Calm Ocean environment
- Sets balanced audio levels for conversation

### Keyboard Shortcuts
- `Ctrl + A + A` - Toggle ambient environment on/off
- Use ambient controls for detailed settings

### Customization
- All preferences are saved to localStorage
- Settings persist between sessions
- Independent volume controls for sounds and music

## Integration with Empathetic Companion

### Automatic Activation
When using the "empathetic-companion" prompt:
- Ambient environment can auto-activate
- Default theme: Calm Ocean
- Optimized audio levels for conversation

### Recommended Settings for Therapy Sessions
- **Ambient Sound Volume**: 30-40%
- **Background Music Volume**: 15-25%
- **Theme**: Calm Ocean or Zen Garden
- **Duration**: Enable throughout entire session

## Troubleshooting

### Audio Not Playing
1. Check browser autoplay policies
2. Ensure user interaction before audio starts
3. Verify file paths and formats
4. Check browser console for errors

### Performance Issues
1. Use compressed video files (H.264, under 10MB)
2. Optimize audio files (MP3, 128-192kbps)
3. Consider disabling video backgrounds on slower devices

### File Not Found Errors
1. Verify file paths match exactly (case-sensitive)
2. Check that files are in the correct directories
3. Ensure files are publicly accessible

## Customization Guide

### Adding New Themes
1. Edit `src/components/AmbientEnvironment.tsx`
2. Add new theme to `ambientThemes` array
3. Include all required properties
4. Add corresponding media files

### Theme Properties
```typescript
{
  id: 'custom-theme',
  name: 'custom-theme',
  displayName: 'My Custom Theme',
  description: 'Description of the theme',
  backgroundColor: 'linear-gradient(180deg, #color1 0%, #color2 100%)',
  backgroundVideo: '/ambient/videos/custom.mp4', // optional
  backgroundImage: '/ambient/images/custom.jpg', // optional
  ambientSound: '/ambient/sounds/custom.mp3',
  backgroundMusic: '/ambient/music/custom.mp3', // optional
  textColor: '#ffffff',
  overlayColor: 'rgba(0, 0, 0, 0.2)' // optional
}
```

## License Considerations

### Commercial Use
- Ensure all media files have appropriate licenses
- Attribution requirements vary by source
- Consider purchasing commercial licenses for business use

### Recommended Licenses
- **Creative Commons Zero (CC0)**: No attribution required
- **Creative Commons Attribution (CC BY)**: Attribution required
- **Royalty-free with attribution**: Free with proper credit

### Attribution Template
```
Audio Credits:
- Ocean waves by [Artist] from Freesound.org (CC BY)
- Piano music by [Artist] from Pixabay.com (CC0)
```

## Best Practices

### For Therapeutic Sessions
1. Start with lower volumes and adjust as needed
2. Choose consistent themes for familiarity
3. Avoid sudden volume changes during conversation
4. Test audio quality before important sessions

### For User Experience
1. Provide easy access to ambient controls
2. Save user preferences automatically
3. Offer quick preset options
4. Allow complete disabling of ambient features

### Performance Optimization
1. Preload essential audio files
2. Use lazy loading for video backgrounds
3. Compress media files appropriately
4. Provide fallbacks for older browsers

This ambient environment system creates a therapeutic atmosphere that enhances the empathetic AI companion experience, promoting relaxation and deeper emotional connection during conversations.
