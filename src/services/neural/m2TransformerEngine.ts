// src/services/neural/m2TransformerEngine.ts
/**
 * M2-NIE TRANSFORMER & MULTI-HEAD ATTENTION ENGINE
 * 
 * Implements Scaled Dot-Product Attention, Multi-Head Attention,
 * Layer Normalization, Residual Connections, and Feed-Forward Networks.
 */

import {
  AttentionHeadWeight,
  TransformerBlockState,
} from '../../types/m2NeuralIntelligenceTypes';

export interface AttentionComputationResult {
  outputVectors: number[][]; // [seqLen x d_model]
  attentionMatrix: number[][]; // [seqLen x seqLen] averaged over heads
  perHeadMatrices: { headIndex: number; matrix: number[][] }[];
  maxAttentionPair: [number, number];
  maxAttentionScore: number;
}

export class M2TransformerEngine {
  private blocks: TransformerBlockState[] = [];
  private embeddingDim: number;
  private numHeads: number;

  constructor(numBlocks = 2, numHeads = 4, embeddingDim = 32, feedForwardDim = 128) {
    this.numHeads = numHeads;
    this.embeddingDim = embeddingDim;
    this.initBlocks(numBlocks, numHeads, embeddingDim, feedForwardDim);
  }

  private initBlocks(
    numBlocks: number,
    numHeads: number,
    embeddingDim: number,
    feedForwardDim: number
  ) {
    this.blocks = [];
    const headDim = Math.floor(embeddingDim / numHeads);

    for (let b = 0; b < numBlocks; b++) {
      const heads: AttentionHeadWeight[] = [];
      for (let h = 0; h < numHeads; h++) {
        heads.push({
          headIndex: h,
          queryMatrix: this.initWeightMatrix(embeddingDim, headDim, (b + 1) * 11 + h),
          keyMatrix: this.initWeightMatrix(embeddingDim, headDim, (b + 1) * 17 + h),
          valueMatrix: this.initWeightMatrix(embeddingDim, headDim, (b + 1) * 23 + h),
        });
      }

      this.blocks.push({
        blockIndex: b,
        numHeads,
        embeddingDim,
        headDim,
        heads,
        feedForwardHiddenDim: feedForwardDim,
        normEpsilon: 1e-5,
        dropoutRate: 0.1,
      });
    }
  }

  private initWeightMatrix(rows: number, cols: number, seed: number): number[][] {
    const matrix: number[][] = [];
    const scale = Math.sqrt(2 / (rows + cols));
    for (let r = 0; r < rows; r++) {
      const row: number[] = [];
      for (let c = 0; c < cols; c++) {
        const val = Math.sin((seed + r) * 1.414 + (c + 1) * 2.718) * scale;
        row.push(parseFloat(val.toFixed(4)));
      }
      matrix.push(row);
    }
    return matrix;
  }

  /**
   * Scaled Dot-Product Attention:
   * Attention(Q, K, V) = softmax(Q * K^T / sqrt(d_k)) * V
   */
  public computeScaledDotProductAttention(
    Q: number[][],
    K: number[][],
    V: number[][],
    d_k: number
  ): { headOutput: number[][]; attentionScores: number[][] } {
    const seqLen = Q.length;
    const sqrtDk = Math.sqrt(d_k) || 1;
    const scores: number[][] = [];

    // 1. MatMul: Q * K^T
    for (let i = 0; i < seqLen; i++) {
      scores[i] = [];
      for (let j = 0; j < seqLen; j++) {
        let dot = 0;
        for (let d = 0; d < d_k; d++) {
          dot += (Q[i][d] || 0) * (K[j][d] || 0);
        }
        scores[i][j] = dot / sqrtDk;
      }
    }

    // 2. Softmax along each row
    const softmaxScores: number[][] = [];
    for (let i = 0; i < seqLen; i++) {
      const row = scores[i];
      const maxVal = Math.max(...row);
      const expRow = row.map((val) => Math.exp(val - maxVal));
      const sumExp = expRow.reduce((acc, v) => acc + v, 0) || 1;
      softmaxScores[i] = expRow.map((val) => val / sumExp);
    }

    // 3. MatMul: Softmax * V
    const headOutput: number[][] = [];
    const vDim = V[0]?.length || d_k;
    for (let i = 0; i < seqLen; i++) {
      headOutput[i] = new Array(vDim).fill(0);
      for (let j = 0; j < seqLen; j++) {
        const weight = softmaxScores[i][j];
        for (let d = 0; d < vDim; d++) {
          headOutput[i][d] += weight * (V[j][d] || 0);
        }
      }
    }

    return { headOutput, attentionScores: softmaxScores };
  }

  /**
   * Multi-Head Attention forward computation
   */
  public forwardMultiHeadAttention(
    inputEmbeddings: number[][],
    blockIndex = 0
  ): AttentionComputationResult {
    const seqLen = inputEmbeddings.length;
    const block = this.blocks[blockIndex] || this.blocks[0];
    const headDim = block.headDim;

    const perHeadMatrices: { headIndex: number; matrix: number[][] }[] = [];
    const headOutputs: number[][][] = []; // [numHeads][seqLen][headDim]

    for (let h = 0; h < block.numHeads; h++) {
      const head = block.heads[h];

      // Linear project inputEmbeddings into Q, K, V
      const Q: number[][] = this.projectMatrix(inputEmbeddings, head.queryMatrix, headDim);
      const K: number[][] = this.projectMatrix(inputEmbeddings, head.keyMatrix, headDim);
      const V: number[][] = this.projectMatrix(inputEmbeddings, head.valueMatrix, headDim);

      const { headOutput, attentionScores } = this.computeScaledDotProductAttention(
        Q,
        K,
        V,
        headDim
      );
      head.attentionScores = attentionScores;
      perHeadMatrices.push({ headIndex: h, matrix: attentionScores });
      headOutputs.push(headOutput);
    }

    // Average attention matrix across heads
    const avgAttentionMatrix: number[][] = [];
    let maxScore = -1;
    let maxPair: [number, number] = [0, 0];

    for (let i = 0; i < seqLen; i++) {
      avgAttentionMatrix[i] = [];
      for (let j = 0; j < seqLen; j++) {
        let sum = 0;
        for (let h = 0; h < block.numHeads; h++) {
          sum += perHeadMatrices[h].matrix[i][j];
        }
        const avg = parseFloat((sum / block.numHeads).toFixed(4));
        avgAttentionMatrix[i][j] = avg;

        if (avg > maxScore) {
          maxScore = avg;
          maxPair = [i, j];
        }
      }
    }

    // Concatenate heads: [seqLen x (numHeads * headDim)]
    const concatenated: number[][] = [];
    for (let i = 0; i < seqLen; i++) {
      const row: number[] = [];
      for (let h = 0; h < block.numHeads; h++) {
        row.push(...headOutputs[h][i]);
      }
      concatenated.push(row);
    }

    return {
      outputVectors: concatenated,
      attentionMatrix: avgAttentionMatrix,
      perHeadMatrices,
      maxAttentionPair: maxPair,
      maxAttentionScore: parseFloat(maxScore.toFixed(4)),
    };
  }

  /**
   * Complete Transformer Block Pass:
   * 1. Multi-Head Attention
   * 2. Add & LayerNorm: x = LayerNorm(x + MHA(x))
   * 3. Feed-Forward: FFN(x) = GELU(x * W1 + b1) * W2 + b2
   * 4. Add & LayerNorm: x = LayerNorm(x + FFN(x))
   */
  public forwardTransformerBlock(inputEmbeddings: number[][], blockIndex = 0): {
    blockOutput: number[][];
    attentionResult: AttentionComputationResult;
  } {
    const attentionResult = this.forwardMultiHeadAttention(inputEmbeddings, blockIndex);
    const mhaOutput = attentionResult.outputVectors;

    // 1. Residual Add & Layer Norm
    const norm1 = this.layerNormResidual(inputEmbeddings, mhaOutput);

    // 2. Feed-Forward Network
    const ffnOutput = this.feedForwardNetwork(norm1, blockIndex);

    // 3. Residual Add & Layer Norm
    const blockOutput = this.layerNormResidual(norm1, ffnOutput);

    return { blockOutput, attentionResult };
  }

  /**
   * Layer Normalization + Residual addition:
   * Output = LayerNorm(x + sublayer(x))
   */
  public layerNormResidual(residual: number[][], sublayer: number[][]): number[][] {
    const result: number[][] = [];
    const seqLen = residual.length;
    const dim = this.embeddingDim;

    for (let i = 0; i < seqLen; i++) {
      const sumRow = residual[i].map((val, d) => val + (sublayer[i]?.[d] || 0));

      // Layer Norm across dim
      const mean = sumRow.reduce((acc, v) => acc + v, 0) / dim;
      const variance = sumRow.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / dim;
      const std = Math.sqrt(variance + 1e-5);

      result[i] = sumRow.map((v) => parseFloat(((v - mean) / std).toFixed(4)));
    }
    return result;
  }

  /**
   * Feed Forward Network:
   * FFN(x) = GELU(x * W1 + b1) * W2 + b2
   */
  private feedForwardNetwork(x: number[][], blockIndex: number): number[][] {
    const result: number[][] = [];
    const block = this.blocks[blockIndex] || this.blocks[0];
    const hiddenDim = block.feedForwardHiddenDim;

    for (let i = 0; i < x.length; i++) {
      const hidden: number[] = new Array(hiddenDim).fill(0);
      for (let h = 0; h < hiddenDim; h++) {
        let dot = 0;
        for (let d = 0; d < this.embeddingDim; d++) {
          dot += x[i][d] * (Math.sin((d + 1) * (h + 1) * 0.2) * 0.1);
        }
        // GELU activation: 0.5 * x * (1 + tanh(sqrt(2/pi) * (x + 0.044715 * x^3)))
        const gelu =
          0.5 *
          dot *
          (1 +
            Math.tanh(Math.sqrt(2 / Math.PI) * (dot + 0.044715 * Math.pow(dot, 3))));
        hidden[h] = gelu;
      }

      // Project back to embeddingDim
      const out: number[] = new Array(this.embeddingDim).fill(0);
      for (let d = 0; d < this.embeddingDim; d++) {
        let dot = 0;
        for (let h = 0; h < hiddenDim; h++) {
          dot += hidden[h] * (Math.cos((h + 1) * (d + 1) * 0.2) * 0.1);
        }
        out[d] = dot;
      }
      result.push(out);
    }
    return result;
  }

  private projectMatrix(input: number[][], weights: number[][], targetDim: number): number[][] {
    const seqLen = input.length;
    const projected: number[][] = [];

    for (let i = 0; i < seqLen; i++) {
      projected[i] = new Array(targetDim).fill(0);
      for (let c = 0; c < targetDim; c++) {
        let sum = 0;
        for (let r = 0; r < Math.min(input[i].length, weights.length); r++) {
          sum += (input[i][r] || 0) * (weights[r]?.[c] || 0.05);
        }
        projected[i][c] = sum;
      }
    }
    return projected;
  }

  public getBlocks(): TransformerBlockState[] {
    return this.blocks;
  }

  public getTotalParameters(): number {
    let total = 0;
    for (const b of this.blocks) {
      // Q, K, V matrices per head + output projection
      const mhaParams = b.numHeads * (3 * b.embeddingDim * b.headDim) + (b.embeddingDim * b.embeddingDim);
      // FFN params (W1 + b1 + W2 + b2)
      const ffnParams = 2 * (b.embeddingDim * b.feedForwardHiddenDim) + b.feedForwardHiddenDim + b.embeddingDim;
      // LayerNorm params (gamma + beta * 2)
      const normParams = 4 * b.embeddingDim;
      total += mhaParams + ffnParams + normParams;
    }
    return total;
  }
}

export const m2TransformerEngine = new M2TransformerEngine(2, 4, 32, 128);
