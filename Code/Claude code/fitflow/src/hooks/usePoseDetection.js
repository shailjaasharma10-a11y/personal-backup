import { useEffect, useState } from 'react';
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgl';
import * as poseDetection from '@tensorflow-models/pose-detection';

export const usePoseDetection = () => {
  const [detector, setDetector] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadModel = async () => {
      try {
        // Force WebGL — avoids WebGPU texture import issues
        await tf.setBackend('webgl');
        await tf.ready();

        const det = await poseDetection.createDetector(
          poseDetection.SupportedModels.MoveNet,
          { modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING }
        );
        setDetector(det);
      } catch (err) {
        console.warn('Pose detection load failed:', err);
      } finally {
        setLoading(false);
      }
    };
    loadModel();
  }, []);

  const estimatePose = async (videoEl) => {
    if (!detector || !videoEl) return null;
    // Only run when video has decoded frames
    if (videoEl.readyState < 2 || videoEl.videoWidth === 0 || videoEl.paused) return null;
    try {
      return await detector.estimatePoses(videoEl, { flipHorizontal: false });
    } catch {
      return null;
    }
  };

  return { detector, estimatePose, loading };
};
