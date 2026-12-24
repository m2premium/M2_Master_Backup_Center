// src/services/neural/m2TokenizationEngine.ts
/**
 * M2-NIE TOKENIZATION ENGINE
 * 
 * Implements tokenization, vocabulary management, attention mask generation,
 * and positional ID mapping for deep neural models and transformers.
 * Supports Subword/BPE-style representation and special M2 tokens.
 */

import { TokenizationResult, TokenEmbedding } from '../../types/m2NeuralIntelligenceTypes';

export interface TokenizerVocabItem {
  id: number;
  token: string;
  isSpecial: boolean;
  frequency: number;
}

export class M2TokenizationEngine {
  private vocab: Map<string, number> = new Map();
  private reverseVocab: Map<number, string> = new Map();
  private nextId = 0;

  // Special tokens
  public readonly PAD_TOKEN = '<pad>';
  public readonly UNK_TOKEN = '<unk>';
  public readonly BOS_TOKEN = '<s>';
  public readonly EOS_TOKEN = '</s>';
  public readonly CTX_TOKEN = '<ctx>';
  public readonly MOD_TOKEN = '<mod>';

  constructor() {
    this.initVocabulary();
  }

  private initVocabulary() {
    // Register special tokens first
    const specials = [
      this.PAD_TOKEN,
      this.UNK_TOKEN,
      this.BOS_TOKEN,
      this.EOS_TOKEN,
      this.CTX_TOKEN,
      this.MOD_TOKEN,
    ];

    specials.forEach((token) => {
      this.vocab.set(token, this.nextId);
      this.reverseVocab.set(this.nextId, token);
      this.nextId++;
    });

    // Seed initial high-frequency domain vocabulary for M2
    const seedWords = [
      'm2', 'master', 'alpha', 'neural', 'intelligence', 'engine', 'deep', 'transformer',
      'attention', 'layer', 'embedding', 'token', 'model', 'inference', 'context', 'module',
      'security', 'zero', 'trust', 'rbac', 'permission', 'auth', 'database', 'schema',
      'eval', 'evaluate', 'learn', 'knowledge', 'vault', 'pattern', 'solution', 'diagnosis',
      'error', 'repair', 'patch', 'sandbox', 'regression', 'backup', 'rollback', 'verify',
      'optimize', 'adam', 'sgd', 'gradient', 'loss', 'accuracy', 'epoch', 'weight', 'bias',
      'offline', 'sync', 'queue', 'telemetry', 'trace', 'response', 'query', 'task', 'intent',
      'code', 'reasoning', 'audit', 'heuristic', 'confidence', 'latency', 'cyber', 'trading',
      'execute', 'dispatch', 'event', 'state', 'cache', 'parameter', 'filter', 'checkpoint',
      'safe', 'critical', 'boundary', 'autonomous', 'proposal', 'version', 'approved', 'system',
    ];

    seedWords.forEach((word) => {
      if (!this.vocab.has(word)) {
        this.vocab.set(word, this.nextId);
        this.reverseVocab.set(this.nextId, word);
        this.nextId++;
      }
    });
  }

  /**
   * Tokenize an input string into tokens, IDs, and attention masks.
   */
  public tokenize(
    text: string,
    options?: {
      maxTokens?: number;
      addSpecialTokens?: boolean;
      padToMax?: boolean;
      contextModuleId?: string;
    }
  ): TokenizationResult {
    const maxTokens = options?.maxTokens || 64;
    const addSpecialTokens = options?.addSpecialTokens !== false;
    const rawTokens: string[] = [];

    if (addSpecialTokens) {
      rawTokens.push(this.BOS_TOKEN);
      if (options?.contextModuleId) {
        rawTokens.push(this.MOD_TOKEN);
        rawTokens.push(options.contextModuleId.toLowerCase());
      }
    }

    // Normalized word & subword splitting
    const words = text
      .toLowerCase()
      .replace(/[^\w\s\-_.:/]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);

    for (const word of words) {
      if (this.vocab.has(word)) {
        rawTokens.push(word);
      } else {
        // Subword splitting or character chunking
        if (word.length > 5) {
          const part1 = word.slice(0, 4);
          const part2 = word.slice(4);
          rawTokens.push(this.vocab.has(part1) ? part1 : this.UNK_TOKEN);
          rawTokens.push(this.vocab.has(part2) ? part2 : this.UNK_TOKEN);
        } else {
          // Add dynamically to vocab if under 4096 entries
          if (this.vocab.size < 4096) {
            this.vocab.set(word, this.nextId);
            this.reverseVocab.set(this.nextId, word);
            this.nextId++;
            rawTokens.push(word);
          } else {
            rawTokens.push(this.UNK_TOKEN);
          }
        }
      }
    }

    if (addSpecialTokens) {
      rawTokens.push(this.EOS_TOKEN);
    }

    // Truncate to maxTokens
    const tokens = rawTokens.slice(0, maxTokens);
    const unrecognized: string[] = [];
    let specialCount = 0;

    const tokenIds: number[] = tokens.map((tok) => {
      if (tok.startsWith('<') && tok.endsWith('>')) {
        specialCount++;
      }
      const id = this.vocab.get(tok);
      if (id !== undefined) return id;
      unrecognized.push(tok);
      return this.vocab.get(this.UNK_TOKEN) || 1;
    });

    const attentionMask = tokenIds.map(() => 1);
    const positionIds = tokenIds.map((_, i) => i);

    // Padding if requested
    if (options?.padToMax && tokenIds.length < maxTokens) {
      const padId = this.vocab.get(this.PAD_TOKEN) || 0;
      while (tokenIds.length < maxTokens) {
        tokens.push(this.PAD_TOKEN);
        tokenIds.push(padId);
        attentionMask.push(0);
        positionIds.push(positionIds.length);
      }
    }

    return {
      tokens,
      tokenIds,
      attentionMask,
      positionIds,
      specialTokensCount: specialCount,
      unrecognizedTokens: unrecognized,
    };
  }

  /**
   * Reconstruct string from token IDs
   */
  public decode(tokenIds: number[], skipSpecialTokens = true): string {
    const words: string[] = [];
    for (const id of tokenIds) {
      const token = this.reverseVocab.get(id) || this.UNK_TOKEN;
      if (skipSpecialTokens && token.startsWith('<') && token.endsWith('>')) {
        continue;
      }
      words.push(token);
    }
    return words.join(' ');
  }

  public getVocabularySize(): number {
    return this.vocab.size;
  }

  public getTokenId(token: string): number | undefined {
    return this.vocab.get(token.toLowerCase());
  }

  public getTokenString(id: number): string {
    return this.reverseVocab.get(id) || this.UNK_TOKEN;
  }

  public getSampleEmbeddings(count = 16, embeddingDim = 32): TokenEmbedding[] {
    const items: TokenEmbedding[] = [];
    let i = 0;
    for (const [token, id] of this.vocab.entries()) {
      if (i >= count) break;
      // Generate deterministic normalized pseudo-vector
      const vector: number[] = [];
      let sumSq = 0;
      for (let d = 0; d < embeddingDim; d++) {
        const val = Math.sin((id + 1) * (d + 1) * 0.35);
        vector.push(val);
        sumSq += val * val;
      }
      const norm = Math.sqrt(sumSq) || 1;
      const normalized = vector.map((v) => parseFloat((v / norm).toFixed(4)));

      items.push({
        tokenId: id,
        tokenText: token,
        vector: normalized,
        frequency: 10 + (id % 50),
      });
      i++;
    }
    return items;
  }
}

export const m2TokenizationEngine = new M2TokenizationEngine();
