import sekat8 from './sekat8.js';
import backendPhp from './backend-php.js';
import backendNode from './backend-node.js';
import javascript from './javascript.js';
import electron from './electron.js';
import nodejsSsr from './nodejs-ssr.js';
import reactNative from './react-native.js';

export const docsSections = [sekat8, backendPhp, backendNode, javascript, electron, nodejsSsr, reactNative];
export const defaultSectionId = docsSections[0].id;

export function findSection(id) {
  return docsSections.find((section) => section.id === id) ?? docsSections[0];
}
