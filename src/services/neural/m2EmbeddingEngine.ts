// src/services/neural/m2EmbeddingEngine.ts
/**
 * M2-NIE EMBEDDING & POSITIONAL ENCODING ENGINE
 * 
 * Generates continuous semantic vector representations,
 * implements Sinusoidal and Learned Positional Encodings,
 * and provides vector cosine similarity / distance operations.
 */

import {
  PositionalEncodingConfig,
  PositionalEncodingType,
  TokenEmbedding,
} from '../../types/m2NeuralIntelligenceTypes';

export class M2EmbeddingEngine {
  private embeddingDim: number;
  private maxSeqLength: number;
  private positionalConfig: PositionalEncodingConfig;
  private learnedPositionTable: number[][] = [];
  private tokenEmbeddingTable: Map<number, number[]> = new Map();

  constructor(embeddingDim = 32, maxSeqLength = 128) {
    this.embeddingDim = embeddingDim;
    this.maxSeqLength = maxSeqLength;
    this.positionalConfig = {
      type: 'SINUSOIDAL',
      maxSequenceLength: maxSeqLength,
      embeddingDim,
      freqBase: 10000,
    };
    this.initLearnedPositionTable();
  }

  private initLearnedPositionTable() {
    this.learnedPositionTable = [];
    for (let pos = 0; pos < this.maxSeqLength; pos++) {
      const row: number[] = [];
      for (let d = 0; d < this.embeddingDim; d++) {
        // Deterministic Xavier-like pseudo random initialization
        const val = Math.sin((pos + 1) * 1.618 + (d + 1) * 0.73) * 0.1;
        row.push(val);
      }
      this.learnedPositionTable.push(row);
    }
  }

  /**
   * Compute Sinusoidal Positional Encoding:
   * PE(pos, 2i)   = sin(pos / 10000^(2i / d_model))
   * PE(pos, 2i+1) = cos(pos / 10000^(2i / d_model))
   */
  public getSinusoidalPositionalEncoding(pos: number, d_model = this.embeddingDim): number[] {
    const pe: number[] = new Array(d_model);
    const base = this.positionalConfig.freqBase || 10000;

    for (let i = 0; i < d_model; i += 2) {
      const denominator = Math.pow(base, (2 * Math.floor(i / 2)) / d_model);
      pe[i] = Math.sin(pos / denominator);
      if (i + 1 < d_model) {
        pe[i + 1] = Math.cos(pos / denominator);
      }
    }
    return pe;
  }

  /**
   * Compute Rotary Positional Embedding (RoPE) rotation component
   */
  public getRotaryEmbedding(vector: number[], pos: number): number[] {
    const rotated = [...vector];
    const base = this.positionalConfig.freqBase || 10000;
    for (let i = 0; i < vector.length - 1; i += 2) {
      const theta = pos / Math.pow(base, i / vector.length);
      const cosTheta = Math.cos(theta);
      const sinTheta = Math.sin(theta);
      const x1 = vector[i];
      const x2 = vector[i + 1];
      rotated[i] = x1 * cosTheta - x2 * sinTheta;
      rotated[i + 1] = x1 * sinTheta + x2 * cosTheta;
    }
    return rotated;
  }

  /**
   * Get or generate a stable vector representation for a token ID
   */
  public getTokenVector(tokenId: number): number[] {
    let vec = this.tokenEmbeddingTable.get(tokenId);
    if (!vec) {
      vec = new Array(this.embeddingDim);
      let sumSq = 0;
      for (let d = 0; d < this.embeddingDim; d++) {
        // High quality pseudo-random uniform initialization
        const val = Math.sin((tokenId + 13) * 31.4159 + (d + 7) * 17.3205) * 0.5;
        vec[d] = val;
        sumSq += val * val;
      }
      // Unit normalization
      const norm = Math.sqrt(sumSq) || 1;
      vec = vec.map((v) => v / norm);
      this.tokenEmbeddingTable.set(tokenId, vec);
    }
    return [...vec];
  }

  /**
   * Compute Combined Input Representation:
   * Input = Token_Embedding(token) + Positional_Encoding(position)
   */
  public embedTokenSequence(
    tokenIds: number[],
    encodingType: PositionalEncodingType = this.positionalConfig.type
  ): {
    combinedEmbeddings: number[][];
    tokenVectors: number[][];
    positionVectors: number[][];
  } {
    const combinedEmbeddings: number[][] = [];
    const tokenVectors: number[][] = [];
    const positionVectors: number[][] = [];

    tokenIds.forEach((tokenId, pos) => {
      const tokenVec = this.getTokenVector(tokenId);
      let posVec: number[];

      switch (encodingType) {
        case 'ROTARY_ROPE':
          posVec = this.getSinusoidalPositionalEncoding(pos, this.embeddingDim);
          tokenVectors.push(tokenVec);
          positionVectors.push(posVec);
          combinedEmbeddings.push(this.getRotaryEmbedding(tokenVec, pos));
          return;

        case 'LEARNED':
          posVec =
            this.learnedPositionTable[pos % this.maxSeqLength] ||
            this.getSinusoidalPositionalEncoding(pos, this.embeddingDim);
          break;

        case 'SINUSOIDAL':
        default:
          posVec = this.getSinusoidalPositionalEncoding(pos, this.embeddingDim);
          break;
      }

      tokenVectors.push(tokenVec);
      positionVectors.push(posVec);

      // Element-wise sum
      const combined = tokenVec.map((tv, idx) => tv + (posVec[idx] || 0));
      combinedEmbeddings.push(combined);
    });

    return {
      combinedEmbeddings,
      tokenVectors,
      positionVectors,
    };
  }

  /**
   * Compute cosine similarity between two high-dimensional vectors
   */
  public cosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length || vecA.length === 0) return 0;
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < vecA.length; i++) {
      dot += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    const denom = Math.sqrt(normA) * Math.sqrt(normB);
    if (denom === 0) return 0;
    return parseFloat((dot / denom).toFixed(4));
  }

  public setPositionalEncodingType(type: PositionalEncodingType) {
    this.positionalConfig.type = type;
  }

  public getPositionalConfig(): PositionalEncodingConfig {
    return { ...this.positionalConfig };
  }

  public getEmbeddingDimensions(): number {
    return this.embeddingDim;
  }
}

export const m2EmbeddingEngine = new M2EmbeddingEngine(32, 128);
