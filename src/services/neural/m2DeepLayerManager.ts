// src/services/neural/m2DeepLayerManager.ts
/**
 * M2-NIE DEEP LAYER MANAGER & ARCHITECTURE ENGINE
 * 
 * Manages configurable deep neural layers, dense projections,
 * activation functions (ReLU, GELU, Swish, Tanh, Sigmoid, Softmax),
 * layer inspection, unit scaling, and parameter budgeting.
 */

import {
  ActivationFunctionType,
  NeuralLayerConfig,
} from '../../types/m2NeuralIntelligenceTypes';

export class M2DeepLayerManager {
  private layers: NeuralLayerConfig[] = [];

  constructor() {
    this.initDefaultLayers();
  }

  private initDefaultLayers() {
    this.layers = [
      {
        layerIndex: 0,
        layerId: 'layer-0-input',
        layerType: 'input',
        units: 64,
        activation: 'linear',
        isTrainable: false,
      },
      {
        layerIndex: 1,
        layerId: 'layer-1-transformer-mha',
        layerType: 'transformer_attention',
        units: 64,
        activation: 'gelu',
        isTrainable: true,
      },
      {
        layerIndex: 2,
        layerId: 'layer-2-layernorm-1',
        layerType: 'layer_norm',
        units: 64,
        activation: 'linear',
        isTrainable: true,
      },
      {
        layerIndex: 3,
        layerId: 'layer-3-feedforward-deep',
        layerType: 'feed_forward',
        units: 128,
        activation: 'gelu',
        dropoutRate: 0.1,
        isTrainable: true,
      },
      {
        layerIndex: 4,
        layerId: 'layer-4-dense-bottleneck',
        layerType: 'dense',
        units: 64,
        activation: 'swish',
        isTrainable: true,
      },
      {
        layerIndex: 5,
        layerId: 'layer-5-residual-add',
        layerType: 'residual_add',
        units: 64,
        activation: 'relu',
        isTrainable: false,
      },
      {
        layerIndex: 6,
        layerId: 'layer-6-output-classification',
        layerType: 'output',
        units: 32,
        activation: 'softmax',
        isTrainable: true,
      },
    ];

    this.initializeWeights();
  }

  private initializeWeights() {
    for (let i = 0; i < this.layers.length; i++) {
      const current = this.layers[i];
      const prevUnits = i === 0 ? current.units : this.layers[i - 1].units;
      const currentUnits = current.units;

      if (current.layerType === 'dense' || current.layerType === 'feed_forward' || current.layerType === 'output') {
        const weights: number[][] = [];
        const scale = Math.sqrt(2 / (prevUnits + currentUnits));

        for (let r = 0; r < prevUnits; r++) {
          const row: number[] = [];
          for (let c = 0; c < currentUnits; c++) {
            row.push(parseFloat(((Math.sin(r * 1.7 + c * 2.3) * scale)).toFixed(4)));
          }
          weights.push(row);
        }
        current.weights = weights;
        current.biases = new Array(currentUnits).fill(0.01);
      }
    }
  }

  /**
   * Apply activation function to a numerical vector
   */
  public applyActivation(vec: number[], type: ActivationFunctionType): number[] {
    switch (type) {
      case 'relu':
        return vec.map((v) => Math.max(0, v));

      case 'gelu':
        // GELU: 0.5 * x * (1 + tanh(sqrt(2/pi) * (x + 0.044715 * x^3)))
        return vec.map((x) => {
          return parseFloat(
            (0.5 * x * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * Math.pow(x, 3))))).toFixed(4)
          );
        });

      case 'swish':
        // Swish/SiLU: x * sigmoid(x)
        return vec.map((x) => {
          const sig = 1 / (1 + Math.exp(-x));
          return parseFloat((x * sig).toFixed(4));
        });

      case 'sigmoid':
        return vec.map((v) => parseFloat((1 / (1 + Math.exp(-v))).toFixed(4)));

      case 'tanh':
        return vec.map((v) => parseFloat(Math.tanh(v).toFixed(4)));

      case 'softmax': {
        const maxVal = Math.max(...vec);
        const exps = vec.map((v) => Math.exp(v - maxVal));
        const sum = exps.reduce((acc, v) => acc + v, 0) || 1;
        return exps.map((e) => parseFloat((e / sum).toFixed(4)));
      }

      case 'linear':
      default:
        return [...vec];
    }
  }

  /**
   * Forward pass through all layers with activation logging
   */
  public forwardLayers(inputVector: number[]): {
    finalOutput: number[];
    activationsTrace: {
      layerIndex: number;
      layerId: string;
      layerType: string;
      activation: string;
      meanActivation: number;
      sparsity: number;
      units: number;
    }[];
  } {
    let currentVector = [...inputVector];
    const trace = [];

    for (let i = 0; i < this.layers.length; i++) {
      const layer = this.layers[i];

      if (layer.weights && layer.weights.length > 0) {
        // Matrix vector multiplication: [currentVector] x [weights] + bias
        const nextVector: number[] = new Array(layer.units).fill(0);
        for (let c = 0; c < layer.units; c++) {
          let sum = layer.biases?.[c] || 0;
          for (let r = 0; r < Math.min(currentVector.length, layer.weights.length); r++) {
            sum += (currentVector[r] || 0) * (layer.weights[r][c] || 0);
          }
          nextVector[c] = sum;
        }
        currentVector = this.applyActivation(nextVector, layer.activation);
      } else {
        // Resize or activation pass
        if (currentVector.length !== layer.units) {
          const resized = new Array(layer.units).fill(0);
          for (let u = 0; u < layer.units; u++) {
            resized[u] = currentVector[u % currentVector.length] || 0.1;
          }
          currentVector = this.applyActivation(resized, layer.activation);
        } else {
          currentVector = this.applyActivation(currentVector, layer.activation);
        }
      }

      // Calculate statistics
      const absValues = currentVector.map(Math.abs);
      const mean = absValues.reduce((a, b) => a + b, 0) / Math.max(absValues.length, 1);
      const zeros = currentVector.filter((v) => Math.abs(v) < 0.001).length;
      const sparsity = zeros / Math.max(currentVector.length, 1);

      trace.push({
        layerIndex: layer.layerIndex,
        layerId: layer.layerId,
        layerType: layer.layerType,
        activation: layer.activation,
        meanActivation: parseFloat(mean.toFixed(4)),
        sparsity: parseFloat(sparsity.toFixed(4)),
        units: layer.units,
      });
    }

    return {
      finalOutput: currentVector,
      activationsTrace: trace,
    };
  }

  /**
   * Add a new configurable deep layer
   */
  public addLayer(
    layerType: NeuralLayerConfig['layerType'],
    units: number,
    activation: ActivationFunctionType
  ): NeuralLayerConfig {
    const layerIndex = this.layers.length;
    const newLayer: NeuralLayerConfig = {
      layerIndex,
      layerId: `layer-${layerIndex}-${layerType}`,
      layerType,
      units,
      activation,
      isTrainable: true,
      dropoutRate: 0.1,
    };

    this.layers.push(newLayer);
    this.initializeWeights();
    return newLayer;
  }

  /**
   * Update existing layer configuration
   */
  public updateLayer(layerIndex: number, patch: Partial<NeuralLayerConfig>): boolean {
    if (!this.layers[layerIndex]) return false;
    this.layers[layerIndex] = { ...this.layers[layerIndex], ...patch };
    this.initializeWeights();
    return true;
  }

  public getLayers(): NeuralLayerConfig[] {
    return [...this.layers];
  }

  public getTotalParameters(): number {
    let total = 0;
    for (const l of this.layers) {
      if (l.weights) {
        total += l.weights.length * l.units;
      }
      if (l.biases) {
        total += l.biases.length;
      }
    }
    return total;
  }
}

export const m2DeepLayerManager = new M2DeepLayerManager();
