export function encodeMetadata(metadata) {
  const json = JSON.stringify(metadata);
  const encoded = btoa(unescape(encodeURIComponent(json)));
  return `data:application/json;base64,${encoded}`;
}

export function decodeMetadata(tokenUri) {
  if (!tokenUri?.includes(',')) {
    throw new Error('Unsupported token metadata URI.');
  }

  const base64Data = tokenUri.split(',')[1];
  const json = decodeURIComponent(escape(atob(base64Data)));
  return JSON.parse(json);
}
