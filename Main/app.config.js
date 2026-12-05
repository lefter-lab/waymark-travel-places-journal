// The USB preview reaches the laptop through adb reverse.
module.exports = ({ config }) => ({
  ...config,
  plugins: [...config.plugins, ['expo-build-properties', {
    android: { usesCleartextTraffic: process.env.EXPO_PUBLIC_API_URL === 'http://127.0.0.1:3000' },
  }]],
});
