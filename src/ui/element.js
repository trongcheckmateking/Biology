function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

export { element };
