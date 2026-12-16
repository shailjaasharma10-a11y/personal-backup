// ViewShift Figma Plugin — code.js

figma.showUI(__html__, { width: 420, height: 640, themeColors: true });

figma.ui.onmessage = async (msg) => {

  if (msg.type === 'convert') {
    const selection = figma.currentPage.selection;
    if (selection.length === 0) {
      figma.ui.postMessage({ type: 'error', message: 'Select a frame or component first.' });
      return;
    }
    const node = selection[0];
    if (node.type !== 'FRAME' && node.type !== 'COMPONENT' && node.type !== 'INSTANCE' && node.type !== 'GROUP') {
      figma.ui.postMessage({ type: 'error', message: 'Please select a Frame, Component, or Group.' });
      return;
    }
    figma.ui.postMessage({ type: 'status', message: 'Exporting frame...' });
    try {
      const bytes = await node.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1 } });
      figma.ui.postMessage({
        type: 'image-ready',
        bytes: Array.from(bytes),
        frameInfo: { name: node.name, width: Math.round(node.width), height: Math.round(node.height) },
      });
    } catch (err) {
      figma.ui.postMessage({ type: 'error', message: 'Failed to export frame: ' + err.message });
    }
  }

  if (msg.type === 'create-frame') {
    try {
      const bytes = new Uint8Array(msg.bytes);
      const image = figma.createImage(bytes);

      const frame = figma.createFrame();
      frame.name = msg.name + ' — Mobile ' + msg.width + 'px';
      frame.resize(msg.width, msg.height);

      // Place next to the original selected frame
      const sel = figma.currentPage.selection;
      if (sel.length > 0) {
        frame.x = sel[0].x + sel[0].width + 100;
        frame.y = sel[0].y;
      }

      frame.fills = [{ type: 'IMAGE', imageHash: image.hash, scaleMode: 'FILL' }];
      figma.currentPage.appendChild(frame);
      figma.viewport.scrollAndZoomIntoView([frame]);
      figma.currentPage.selection = [frame];

      figma.ui.postMessage({ type: 'frame-created', name: frame.name });
    } catch (err) {
      figma.ui.postMessage({ type: 'error', message: 'Failed to create frame: ' + err.message });
    }
  }

  if (msg.type === 'resize') {
    figma.ui.resize(msg.width, msg.height);
  }

  if (msg.type === 'close') {
    figma.closePlugin();
  }
};

function sendSelectionInfo() {
  const selection = figma.currentPage.selection;
  if (selection.length > 0) {
    const node = selection[0];
    figma.ui.postMessage({
      type: 'selection',
      name: node.name,
      width: Math.round(node.width),
      height: Math.round(node.height),
      nodeType: node.type,
    });
  } else {
    figma.ui.postMessage({ type: 'selection', name: null });
  }
}

figma.on('selectionchange', sendSelectionInfo);
sendSelectionInfo();
