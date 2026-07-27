
import { PCPart, PCModel, DiagnosisSession, PCRecommendationResponse, AppState, AIContext, AppTab } from '../types';
import { authService } from './authService';

const DB_KEYS = {
  PARTS: 'pca_parts',
  MODELS: 'pca_models',
  DIAGNOSIS_SESSIONS: 'pca_diagnosis_sessions',
  SAVED_RECOMMENDATIONS: 'pca_saved_recs',
  APP_STATE: 'pca_app_state',
  AI_CONTEXT: 'pca_ai_context'
};

export const db = {
  init: () => {
    // Seed hardware data - Expanded with "A lot of components" and updated prices
    if (!localStorage.getItem(DB_KEYS.PARTS)) {
      localStorage.setItem(DB_KEYS.PARTS, JSON.stringify([
        // CPUs
        { id: 'c1', type: 'CPU', name: 'AMD Ryzen 5 7600X', specs: '6C/12T, 4.7GHz', price: 199, performanceTier: 'Mid', socket: 'AM5', wattage: 105 },
        { id: 'c2', type: 'CPU', name: 'Intel Core i9-14900K', specs: '24C/32T, 6.0GHz', price: 549, performanceTier: 'Ultra', socket: 'LGA1700', wattage: 253 },
        { id: 'c3', type: 'CPU', name: 'AMD Ryzen 7 7800X3D', specs: '8C/16T, Gaming King', price: 349, performanceTier: 'High', socket: 'AM5', wattage: 120 },
        { id: 'c4', type: 'CPU', name: 'Intel Core i5-13600K', specs: '14C/20T, 5.1GHz', price: 279, performanceTier: 'Mid', socket: 'LGA1700', wattage: 181 },
        { id: 'c5', type: 'CPU', name: 'AMD Ryzen 9 7950X', specs: '16C/32T, 4.5GHz', price: 499, performanceTier: 'Ultra', socket: 'AM5', wattage: 170 },
        { id: 'c6', type: 'CPU', name: 'Intel Core i7-14700K', specs: '20C/28T, 5.6GHz', price: 389, performanceTier: 'High', socket: 'LGA1700', wattage: 253 },
        { id: 'c7', type: 'CPU', name: 'AMD Ryzen 5 5600', specs: '6C/12T, 3.5GHz', price: 119, performanceTier: 'Entry', socket: 'AM4', wattage: 65 },
        { id: 'c8', type: 'CPU', name: 'Intel Core i3-12100F', specs: '4C/8T, 3.3GHz', price: 89, performanceTier: 'Entry', socket: 'LGA1700', wattage: 58 },
        { id: 'c9', type: 'CPU', name: 'AMD Ryzen 7 5800X3D', specs: '8C/16T, 3.4GHz', price: 299, performanceTier: 'High', socket: 'AM4', wattage: 105 },
        { id: 'c10', type: 'CPU', name: 'Intel Core i5-12400F', specs: '6C/12T, 2.5GHz', price: 129, performanceTier: 'Entry', socket: 'LGA1700', wattage: 65 },
        { id: 'c11', type: 'CPU', name: 'AMD Ryzen 9 7900X', specs: '12C/24T, 4.7GHz', price: 419, performanceTier: 'Ultra', socket: 'AM5', wattage: 170 },

        // GPUs
        { id: 'g1', type: 'GPU', name: 'NVIDIA RTX 4060 Ti', specs: '8GB VRAM', price: 379, performanceTier: 'Mid', wattage: 160 },
        { id: 'g2', type: 'GPU', name: 'NVIDIA RTX 4090', specs: '24GB VRAM', price: 1599, performanceTier: 'Ultra', wattage: 450 },
        { id: 'g3', type: 'GPU', name: 'AMD Radeon RX 7800 XT', specs: '16GB VRAM', price: 479, performanceTier: 'High', wattage: 263 },
        { id: 'g4', type: 'GPU', name: 'NVIDIA RTX 4070 Super', specs: '12GB VRAM', price: 579, performanceTier: 'High', wattage: 220 },
        { id: 'g5', type: 'GPU', name: 'AMD Radeon RX 7900 XTX', specs: '24GB VRAM', price: 899, performanceTier: 'Ultra', wattage: 355 },
        { id: 'g6', type: 'GPU', name: 'NVIDIA RTX 4080 Super', specs: '16GB VRAM', price: 949, performanceTier: 'Ultra', wattage: 320 },
        { id: 'g7', type: 'GPU', name: 'AMD Radeon RX 7600', specs: '8GB VRAM', price: 249, performanceTier: 'Entry', wattage: 165 },
        { id: 'g8', type: 'GPU', name: 'NVIDIA RTX 3060', specs: '12GB VRAM', price: 289, performanceTier: 'Entry', wattage: 170 },
        { id: 'g9', type: 'GPU', name: 'AMD Radeon RX 6700 XT', specs: '12GB VRAM', price: 319, performanceTier: 'Mid', wattage: 230 },
        { id: 'g10', type: 'GPU', name: 'NVIDIA RTX 4070 Ti Super', specs: '16GB VRAM', price: 799, performanceTier: 'Ultra', wattage: 285 },
        { id: 'g11', type: 'GPU', name: 'AMD Radeon RX 7700 XT', specs: '12GB VRAM', price: 399, performanceTier: 'Mid', wattage: 245 },

        // Motherboards
        { id: 'm1', type: 'Motherboard', name: 'ASUS ROG STRIX X670E-E', specs: 'WiFi 6E, AM5', price: 459, performanceTier: 'Ultra', socket: 'AM5', formFactor: 'ATX' },
        { id: 'm2', type: 'Motherboard', name: 'MSI PRO Z790-P', specs: 'DDR5, LGA1700', price: 179, performanceTier: 'Mid', socket: 'LGA1700', formFactor: 'ATX' },
        { id: 'm3', type: 'Motherboard', name: 'Gigabyte B650 AORUS ELITE', specs: 'AM5, DDR5', price: 199, performanceTier: 'Mid', socket: 'AM5', formFactor: 'ATX' },
        { id: 'm4', type: 'Motherboard', name: 'ASRock Z790 Taichi', specs: 'LGA1700, E-ATX', price: 429, performanceTier: 'Ultra', socket: 'LGA1700', formFactor: 'E-ATX' },
        { id: 'm5', type: 'Motherboard', name: 'ASUS PRIME B760M-A', specs: 'LGA1700, Micro-ATX', price: 139, performanceTier: 'Entry', socket: 'LGA1700', formFactor: 'mATX' },
        { id: 'm6', type: 'Motherboard', name: 'MSI B550 TOMAHAWK', specs: 'AM4, ATX', price: 149, performanceTier: 'Mid', socket: 'AM4', formFactor: 'ATX' },
        { id: 'm7', type: 'Motherboard', name: 'Gigabyte B550M DS3H', specs: 'AM4, Micro-ATX', price: 89, performanceTier: 'Entry', socket: 'AM4', formFactor: 'mATX' },
        { id: 'm8', type: 'Motherboard', name: 'NZXT N7 B650E', specs: 'AM5, Wi-Fi 6E', price: 299, performanceTier: 'High', socket: 'AM5', formFactor: 'ATX' },

        // RAM
        { id: 'r1', type: 'RAM', name: 'Corsair Vengeance 32GB (2x16)', specs: 'DDR5-6000, CL30', price: 99, performanceTier: 'High' },
        { id: 'r2', type: 'RAM', name: 'G.Skill Trident Z5 64GB (2x32)', specs: 'DDR5-6400', price: 219, performanceTier: 'Ultra' },
        { id: 'r3', type: 'RAM', name: 'Teamgroup T-Force 16GB (2x8)', specs: 'DDR5-5200', price: 59, performanceTier: 'Entry' },
        { id: 'r4', type: 'RAM', name: 'Kingston Fury Renegade 32GB', specs: 'DDR5-7200', price: 159, performanceTier: 'Ultra' },
        { id: 'r5', type: 'RAM', name: 'Corsair Vengeance LPX 16GB', specs: 'DDR4-3200', price: 45, performanceTier: 'Entry' },
        { id: 'r6', type: 'RAM', name: 'Crucial Pro 32GB (2x16)', specs: 'DDR5-5600', price: 85, performanceTier: 'Mid' },
        { id: 'r7', type: 'RAM', name: 'G.Skill Ripjaws V 32GB', specs: 'DDR4-3600', price: 65, performanceTier: 'Mid' },

        // Storage
        { id: 's1', type: 'Storage', name: 'Samsung 980 Pro 2TB', specs: 'Gen4 NVMe, 7000MB/s', price: 149, performanceTier: 'High' },
        { id: 's2', type: 'Storage', name: 'Crucial P3 1TB', specs: 'NVMe Gen3', price: 59, performanceTier: 'Mid' },
        { id: 's3', type: 'Storage', name: 'WD Black SN850X 4TB', specs: 'Gen4 NVMe', price: 299, performanceTier: 'Ultra' },
        { id: 's4', type: 'Storage', name: 'Samsung 870 EVO 2TB', specs: 'SATA SSD', price: 129, performanceTier: 'Mid' },
        { id: 's5', type: 'Storage', name: 'Kingston NV2 1TB', specs: 'Gen4 NVMe', price: 49, performanceTier: 'Entry' },
        { id: 's6', type: 'Storage', name: 'Samsung 990 Pro 2TB', specs: 'Gen4 NVMe, 7450MB/s', price: 169, performanceTier: 'Ultra' },
        { id: 's7', type: 'Storage', name: 'Seagate Barracuda 2TB', specs: '7200RPM HDD', price: 55, performanceTier: 'Entry' },

        // PSUs
        { id: 'p1', type: 'PSU', name: 'Corsair RM850x', specs: '850W, 80+ Gold', price: 119, performanceTier: 'High', wattage: 850 },
        { id: 'p2', type: 'PSU', name: 'EVGA SuperNOVA 1000G', specs: '1000W, Gold', price: 169, performanceTier: 'Ultra', wattage: 1000 },
        { id: 'p3', type: 'PSU', name: 'SeaSonic FOCUS 750W', specs: '750W, Gold', price: 99, performanceTier: 'Mid', wattage: 750 },
        { id: 'p4', type: 'PSU', name: 'Thermaltake Toughpower 1200W', specs: '1200W, Platinum', price: 219, performanceTier: 'Ultra', wattage: 1200 },
        { id: 'p5', type: 'PSU', name: 'Corsair CX650M', specs: '650W, 80+ Bronze', price: 69, performanceTier: 'Entry', wattage: 650 },
        { id: 'p6', type: 'PSU', name: 'MSI MAG A850GL', specs: '850W, 80+ Gold, ATX 3.0', price: 109, performanceTier: 'High', wattage: 850 },
        { id: 'p7', type: 'PSU', name: 'be quiet! Dark Power 13', specs: '1000W, Titanium', price: 259, performanceTier: 'Ultra', wattage: 1000 },

        // Cases
        { id: 'ca1', type: 'Case', name: 'Lian Li PC-O11 Dynamic', specs: 'Mid Tower, Glass', price: 129, performanceTier: 'High', formFactor: 'ATX' },
        { id: 'ca2', type: 'Case', name: 'NZXT H5 Flow', specs: 'Compact Mid Tower', price: 84, performanceTier: 'Mid', formFactor: 'ATX' },
        { id: 'ca3', type: 'Case', name: 'Fractal Design North', specs: 'Mid Tower, Wood Accents', price: 129, performanceTier: 'High', formFactor: 'ATX' },
        { id: 'ca4', type: 'Case', name: 'Corsair 4000D Airflow', specs: 'Mid Tower', price: 89, performanceTier: 'Mid', formFactor: 'ATX' },
        { id: 'ca5', type: 'Case', name: 'Hyte Y60', specs: 'Panoramic Mid Tower', price: 179, performanceTier: 'Ultra', formFactor: 'ATX' },
        { id: 'ca6', type: 'Case', name: 'Phanteks Eclipse G360A', specs: 'Mid Tower, Mesh', price: 99, performanceTier: 'Mid', formFactor: 'ATX' },
        { id: 'ca7', type: 'Case', name: 'Montech AIR 903 MAX', specs: 'High Airflow Mid Tower', price: 75, performanceTier: 'Entry', formFactor: 'ATX' },
        { id: 'ca8', type: 'Case', name: 'Cooler Master NR200', specs: 'Mini-ITX Case', price: 99, performanceTier: 'High', formFactor: 'Mini-ITX' },

        // Coolers
        { id: 'co1', type: 'Cooler', name: 'Noctua NH-D15', specs: 'Dual-Tower Air Cooler', price: 109, performanceTier: 'High' },
        { id: 'co2', type: 'Cooler', name: 'NZXT Kraken Elite 360', specs: '360mm AIO, LCD', price: 269, performanceTier: 'Ultra' },
        { id: 'co3', type: 'Cooler', name: 'Deepcool AK620', specs: 'High-Perf Air Cooler', price: 54, performanceTier: 'Mid' },
        { id: 'co4', type: 'Cooler', name: 'Arctic Liquid Freezer III 240', specs: '240mm AIO', price: 89, performanceTier: 'High' },
        { id: 'co5', type: 'Cooler', name: 'Cooler Master Hyper 212', specs: 'Budget Air Cooler', price: 34, performanceTier: 'Entry' },
        { id: 'co6', type: 'Cooler', name: 'Thermalright Peerless Assassin 120', specs: 'Dual-Tower Air', price: 35, performanceTier: 'High' },
        { id: 'co7', type: 'Cooler', name: 'Corsair iCUE H150i Elite', specs: '360mm AIO', price: 189, performanceTier: 'Ultra' },
      ]));
    }
    if (!localStorage.getItem(DB_KEYS.MODELS)) {
      localStorage.setItem(DB_KEYS.MODELS, JSON.stringify([
        { id: 'm1', brand: 'ASUS', model: 'ROG Zephyrus G14', type: 'Laptop', price: 1599, specs: { cpu: 'Ryzen 9 7940HS', gpu: 'RTX 4070', ram: '16GB', storage: '1TB', screen: '14" QHD 165Hz' }, suitabilityScore: 0, reasoning: "Perfect balance of portability and power." },
        { id: 'm2', brand: 'Dell', model: 'XPS 13', type: 'Laptop', price: 999, specs: { cpu: 'Intel i7-1355U', gpu: 'Iris Xe', ram: '16GB', storage: '512GB' }, suitabilityScore: 0, reasoning: "The gold standard for productivity and battery life." },
      ]));
    }
  },

  saveAppState: (state: Partial<AppState>) => {
    const current = db.getAppState();
    const updated = { ...current, ...state, lastUpdated: new Date().toISOString() };
    localStorage.setItem(DB_KEYS.APP_STATE, JSON.stringify(updated));
  },

  getAppState: (): AppState => {
    const saved = localStorage.getItem(DB_KEYS.APP_STATE);
    return saved ? JSON.parse(saved) : { activeTab: AppTab.DASHBOARD, lastUpdated: new Date().toISOString() };
  },

  saveAIContext: (context: AIContext) => {
    localStorage.setItem(DB_KEYS.AI_CONTEXT, JSON.stringify(context));
  },

  getAIContext: (): AIContext => {
    const sessionId = authService.getAnonymousId();
    const saved = localStorage.getItem(DB_KEYS.AI_CONTEXT);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.sessionId === sessionId) return parsed;
    }
    return {
      sessionId,
      memorySummary: "User is a new visitor. No previous history.",
      updatedAt: new Date().toISOString(),
      interactionCount: 0
    };
  },

  getParts: (): PCPart[] => JSON.parse(localStorage.getItem(DB_KEYS.PARTS) || '[]'),
  getModels: (): PCModel[] => JSON.parse(localStorage.getItem(DB_KEYS.MODELS) || '[]'),

  saveDiagnosisSession: (session: DiagnosisSession) => {
    const user = authService.getCurrentUser();
    const ownerId = user ? user.id : authService.getAnonymousId();
    session.userId = ownerId;

    const sessions = db.getDiagnosisSessions();
    const index = sessions.findIndex(s => s.id === session.id);
    if (index >= 0) sessions[index] = session;
    else sessions.push(session);
    localStorage.setItem(DB_KEYS.DIAGNOSIS_SESSIONS, JSON.stringify(sessions));
  },

  getDiagnosisSessions: (): DiagnosisSession[] => {
    const all = JSON.parse(localStorage.getItem(DB_KEYS.DIAGNOSIS_SESSIONS) || '[]');
    const user = authService.getCurrentUser();
    const ownerId = user ? user.id : authService.getAnonymousId();
    return all.filter((s: DiagnosisSession) => s.userId === ownerId);
  },

  getActiveDiagnosis: (): DiagnosisSession | undefined => {
    return db.getDiagnosisSessions().find(s => s.status === 'active');
  },

  closeDiagnosis: (id: string, status: 'solved' | 'unsolved') => {
    const sessions = JSON.parse(localStorage.getItem(DB_KEYS.DIAGNOSIS_SESSIONS) || '[]');
    const session = sessions.find((s: any) => s.id === id);
    if (session) {
      session.status = status;
      localStorage.setItem(DB_KEYS.DIAGNOSIS_SESSIONS, JSON.stringify(sessions));
    }
  },

  saveRecommendation: (rec: PCRecommendationResponse) => {
    const user = authService.getCurrentUser();
    const ownerId = user ? user.id : authService.getAnonymousId();
    const saved = JSON.parse(localStorage.getItem(DB_KEYS.SAVED_RECOMMENDATIONS) || '[]');
    
    rec.userId = ownerId;
    rec.isSaved = true;
    
    if (!saved.find((r: any) => r.id === rec.id)) {
      saved.push(rec);
      localStorage.setItem(DB_KEYS.SAVED_RECOMMENDATIONS, JSON.stringify(saved));
    }
  },

  getSavedRecommendations: (): PCRecommendationResponse[] => {
    const all = JSON.parse(localStorage.getItem(DB_KEYS.SAVED_RECOMMENDATIONS) || '[]');
    const user = authService.getCurrentUser();
    const ownerId = user ? user.id : authService.getAnonymousId();
    return all.filter((r: PCRecommendationResponse) => r.userId === ownerId);
  }
};
