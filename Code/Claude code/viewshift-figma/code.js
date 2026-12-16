// ViewShift Figma Plugin — code.js
// Runs in Figma's sandbox. Exports selected frame as PNG and communicates with ui.html.

figma.showUI(__html__, { width: 420, height: 640, themeColors: true });

// Listen for messages from the UI
figma.ui.onmessage = async (msg) => {
  if (msg.type === 'convert') {
    const selection = figma.currentPage.selection;

    if (selection.length === 0) {
      figma.ui.postMessage({ type: 'error', message: 'Select a frame or component first.' });
      return;
    }

    const node = selection[0];

    // Check if it's a frame-like node
    if (node.type !== 'FRAME' && node.type !== 'COMPONENT' && node.type !== 'INSTANCE' && node.type !== 'GROUP') {
      figma.ui.postMessage({ type: 'error', message: 'Please select a Frame, Component, or Group.' });
      return;
    }

    figma.ui.postMessage({ type: 'status', message: 'Exporting frame...' });

    try {
      // Export the selected node as PNG at 1x
      const bytes = await node.exportAsync({
        format: 'PNG',
        constraint: { type: 'SCALE', value: 1 },
      });

      // Get frame dimensions for context
      const frameInfo = {
        name: node.name,
        width: Math.round(node.width),
        height: Math.round(node.height),
      };

      figma.ui.postMessage({
        type: 'image-ready',
        bytes: Array.from(bytes),
        frameInfo: frameInfo,
      });
    } catch (err) {
      figma.ui.postMessage({ type: 'error', message: 'Failed to export frame: ' + err.message });
    }
  }

  if (msg.type === 'resize') {
    figma.ui.resize(msg.width, msg.height);
  }

  if (msg.type === 'close') {
    figma.closePlugin();
  }
};

// Send initial selection info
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
