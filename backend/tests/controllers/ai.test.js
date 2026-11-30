import { describe, it, expect, vi, beforeEach } from 'vitest';

// 1. Import fungsi controller yang mau diuji
import { recommend, getHistoryList } from '../../src/controllers/ai.controller.js';

// 2. Import fungsi asli dari dependency (ini akan kita palsukan)
import * as geminiConfig from '../../src/config/gemini.js';
import * as historyData from '../../src/data/history.data.js';
import * as aiGuard from '../../src/data/aiGuard.js';
import * as aiFallback from '../../src/data/aiFallback.js';

// 3. Beritahu Vitest untuk memalsukan file-file tersebut
vi.mock('../../src/config/gemini.js');
vi.mock('../../src/data/history.data.js');
vi.mock('../../src/data/aiGuard.js');
vi.mock('../../src/data/aiFallback.js');

describe('AI Controller', () => {
  let req, res, next;

  beforeEach(() => {
    vi.clearAllMocks();

    req = { body: {}, query: {} };
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    next = vi.fn();

    // Menggunakan spyOn untuk memalsukan fungsi yang sudah diimport.
    // Ini adalah cara paling stabil untuk Vitest versi baru.
    vi.spyOn(aiGuard, 'splitIngredientList').mockReturnValue(['ayam', 'bawang']);
    vi.spyOn(aiGuard, 'isBasicSeasoning').mockReturnValue(true);
    vi.spyOn(aiGuard, 'matchesInput').mockReturnValue(true);
  });

  describe('recommend()', () => {
    
    it('harus mengembalikan 422 jika input adalah gibberish / non-kuliner', async () => {
      req.body = { ingredients: 'asdasd' };
      
      // Palsukan isGibberishInput agar mengembalikan true
      vi.spyOn(aiGuard, 'isGibberishInput').mockReturnValue(true); 
      
      await recommend(req, res);
      
      expect(res.status).toHaveBeenCalledWith(422);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        reason: "off_topic"
      }));
    });

    it('harus sukses (200) dan mengembalikan resep dari Gemini jika berhasil', async () => {
      req.body = { ingredients: 'ayam, garam' };
      
      vi.spyOn(aiGuard, 'isGibberishInput').mockReturnValue(false);
      vi.spyOn(aiGuard, 'isNonCulinaryInput').mockReturnValue(false);

      // Palsukan getAiClient dan kembalian Gemini
      const mockAiClient = {
        models: {
          generateContent: vi.fn().mockResolvedValue({
            text: JSON.stringify([{
              nama: "Ayam Goreng",
              deskripsi: "Enak",
              bahanUtama: ["ayam"],
              bahanTambahan: ["garam"],
              langkah: ["Goreng ayam", "Sajikan"]
            }])
          })
        }
      };
      vi.spyOn(geminiConfig, 'getAiClient').mockReturnValue(mockAiClient);

      await recommend(req, res);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        source: "gemini-live"
      }));
    });

    it('harus menggunakan Fallback lokal jika Gemini mengembalikan error', async () => {
      req.body = { ingredients: 'ayam' };
      
      vi.spyOn(aiGuard, 'isGibberishInput').mockReturnValue(false);
      vi.spyOn(aiGuard, 'isNonCulinaryInput').mockReturnValue(false);
      vi.spyOn(aiGuard, 'isCulinaryInput').mockReturnValue(true); 

      // Palsukan getAiClient agar melempar error
      const mockAiClient = {
        models: {
          generateContent: vi.fn().mockRejectedValue(new Error("API Limit"))
        }
      };
      vi.spyOn(geminiConfig, 'getAiClient').mockReturnValue(mockAiClient);

      // Palsukan fallback
      vi.spyOn(aiFallback, 'buildFallbackRecipes').mockReturnValue([{ nama: "Ayam Fallback", bahanUtama: ["ayam"] }]);

      await recommend(req, res);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        source: "fallback"
      }));
    });
  });

  describe('getHistoryList()', () => {
    
    it('harus mengembalikan data history sukses', async () => {
      req.query.limit = '5';
      
      vi.spyOn(historyData, 'getAiHistory').mockResolvedValue([{ id: 1, ingredients: 'ayam' }]);

      await getHistoryList(req, res, next);

      expect(historyData.getAiHistory).toHaveBeenCalledWith(5);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        count: 1,
        data: [{ id: 1, ingredients: 'ayam' }]
      });
    });

    it('harus memanggil next(error) jika terjadi error di database', async () => {
      const fakeError = new Error("DB Error");
      vi.spyOn(historyData, 'getAiHistory').mockRejectedValue(fakeError);

      await getHistoryList(req, res, next);

      expect(next).toHaveBeenCalledWith(fakeError);
    });
  });
});