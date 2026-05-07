const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  crypto: require.resolve('react-native-get-random-values'),
  buffer: require.resolve('buffer'),
};

config.resolver.sourceExts = [...config.resolver.sourceExts, 'cjs'];

module.exports = config;
