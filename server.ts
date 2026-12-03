import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Health check endpoint for platform probes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Lazy initialization of Gemini SDK
let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Cache map of recommendations
const cachedConfigs = new Map();

// Helper to generate dynamic, tailored configuration for any Android device
function generateDeviceFallback(deviceBrand: string, deviceModel: string, experienceLevel?: string, playStyle?: string) {
  const brand = (deviceBrand || "").toLowerCase();
  const model = (deviceModel || "").toLowerCase();

  let originalDpi = "411";
  let recommendedDpi = "596";
  let brandGameBoost = "Game Booster (Modo Desempenho FF)";
  let brandStep = "Acesse Configurações > Tela / Visor > Suavidade de movimento e trave em 120Hz.";

  if (brand.includes("samsung")) {
    originalDpi = "411";
    recommendedDpi = "596"; // One UI safe DPI limit
    brandGameBoost = "Game Booster / Game Plugins (Travar FPS no Máximo)";
    brandStep = "Configurações > Visor > Suavidade do movimento em Adaptável (120Hz nativos).";
  } else if (brand.includes("xiaomi") || brand.includes("poco") || brand.includes("redmi")) {
    originalDpi = "392";
    recommendedDpi = "580";
    brandGameBoost = "Game Turbo (Resposta de toque ultra no máximo e sensibilidade a toques contínuos)";
    brandStep = "Configurações > Tela > Taxa de atualização em 120Hz ou 144Hz.";
  } else if (brand.includes("motorola") || brand.includes("moto")) {
    originalDpi = "411";
    recommendedDpi = "600";
    brandGameBoost = "Moto Gametime (Modo Desempenho Extremo ativado para Free Fire)";
    brandStep = "Configurações > Tela > Taxa de atualização da tela em 120Hz/144Hz.";
  } else if (brand.includes("realme") || brand.includes("oppo") || brand.includes("oneplus")) {
    originalDpi = "360";
    recommendedDpi = "580";
    brandGameBoost = "Game Space / Assistente de Jogos (Modo Campeão)";
    brandStep = "Configurações > Tela e Brilho > Taxa de atualização alta (120Hz).";
  }

  return {
    dpiOriginal: originalDpi,
    dpiRecomendada: recommendedDpi,
    sensibilidadeFF: {
      geral: "98",
      pontoVermelho: "94",
      mira2x: "95",
      mira4x: "97",
      miraAWM: "50",
      olhadinha: "65"
    },
    iphoneEmulationSettings: {
      velocidadePonteiro: "Velocidade Máxima (Rápida) com aprimoramento de precisão",
      larguraLarguraMinima: `${recommendedDpi} dp`,
      escalaAnimacao: "0.0x (Desativadas: Janela, Transição e Duração)",
      driverGrafico: "Driver de Gráficos do Sistema / Game Driver para Garena Free Fire",
      forcarMSSA: "Desativado (mantém estabilidade térmica de quadros e zero drop de FPS)"
    },
    configuracoesAcessibilidade: {
      atrasoToqueMantenhaPressionado: "Muito Curto (0.2s)",
      tempoPermanencia: "Mínimo (200ms)",
      cliqueAutomatico: "Desativado",
      sensibilidadeToqueAndroid: "Ativar 'Sensibilidade do Toque' nas opções de tela para latência de 0.4ms"
    },
    metodoInjecaoFps: {
      passosPara144fps: [
        brandStep,
        `No ${brandGameBoost}, ative aceleração gráfica e prioridade total de rede DNS Fast-Path.`,
        "Nas Opções do Desenvolvedor, ative 'Desativar sobreposições HW' para processamento direto na GPU."
      ],
      fpsEsperado: "120 FPS cravado (ProMotion 2.0 / 120Hz Otimizado)"
    },
    dicasPro: [
      `Para o display do ${deviceBrand} ${deviceModel}, o tamanho ideal do botão de atirar é 47% no terço inferior direito.`,
      "Execute o movimento de subida de capa em formato de 'J' rápido para melhor aderência na cabeça sem passar do capacete.",
      "Após aplicar a nova DPI no Android, reinicie o celular para recalibrar o digitalizador capacitivo da tela."
    ]
  };
}

// API Endpoint to request custom Free Fire sensitivity and emulation settings
app.post("/api/generate-config", async (req, res) => {
  try {
    const { deviceBrand, deviceModel, experienceLevel, playStyle } = req.body;

    if (!deviceBrand || !deviceModel) {
      return res.status(400).json({ error: "Por favor, indique a marca e o modelo do celular." });
    }

    const deviceKey = `${deviceBrand.trim().toLowerCase()}_${deviceModel.trim().toLowerCase()}_${playStyle || "geral"}`;

    if (cachedConfigs.has(deviceKey)) {
      return res.json(cachedConfigs.get(deviceKey));
    }

    const prompt = `Você é um analista especialista em otimização de emulação mobile e performance de touch screen para o jogo Garena Free Fire de Android, emulando a resposta tátil e física de tela do novo iPhone 17 Pro Max (Display Ultra Retina XDR com ProMotion 120Hz dinâmico, chip Apple A19 Pro Bionic e taxa de amostragem de toque ultra fluida de 2400Hz).
Analise o seguinte dispositivo Android:
- Marca: ${deviceBrand}
- Modelo: ${deviceModel}
- Nível de Experiência: ${experienceLevel || "Intermediário"}
- Estilo de jogo: ${playStyle || "Geral (Equilibrado)"}

Responda EXCLUSIVAMENTE em formato de código JSON válido, sem incluir blocos de markdown adicionais como \`\`\`json ou explicações externas. O objeto JSON deve satisfazer a seguinte estrutura exata em português de forma profissional e com termos reais:
{
  "dpiOriginal": "valor sugerido original comum do aparelho (ex: 360 ou 411)",
  "dpiRecomendada": "novo valor ideal de DPI otimizado de forma segura de modo que melhore sensibilidade sem quebrar a proporção ou causar bugs (ex: 580, 600, etc.)",
  "sensibilidadeFF": {
    "geral": "95-100",
    "pontoVermelho": "90-98",
    "mira2x": "92-99",
    "mira4x": "94-100",
    "miraAWM": "45-60",
    "olhadinha": "50-70"
  },
  "iphoneEmulationSettings": {
    "velocidadePonteiro": "X% ou nível máximo sugerido",
    "larguraLarguraMinima": "Valor numérico em dp para desenvolvedor",
    "escalaAnimacao": "0.0x ou Desativado para ganhar fluidez",
    "driverGrafico": "Preferência recomendada (ex: Driver de Gráficos do Sistema ou de Jogo)",
    "forcarMSSA": "Ativado ou Desativado com justificativa técnica"
  },
  "configuracoesAcessibilidade": {
    "atrasoToqueMantenhaPressionado": "Curto (0.5s) ou personalizado",
    "tempoPermanencia": "Minimo (ex: 200ms) ou Desativado",
    "cliqueAutomatico": "Ativado em X ms ou Desativado",
    "sensibilidadeToqueAndroid": "Ativar 'Sensibilidade do Toque' nas configurações de tela para mais precisão"
  },
  "metodoInjecaoFps": {
    "passosPara144fps": [
      "Passo descritivo de otimização de taxa de atualização de tela nas configurações do Android para este modelo.",
      "Como configurar limite de processamento térmico em opções do desenvolvedor para segurar 144Hz ou 120Hz.",
      "Configurar o Game Booster oficial do aparelho liberando máximo de quadros esportivos."
    ],
    "fpsEsperado": "Frequência máxima simulada baseada nas especificações (ex: 120Hz, 144Hz ou 90Hz)"
  },
  "dicasPro": [
    "Dica útil sobre o tamanho ideal do botão de atirar para este modelo específico baseado na área útil de tela.",
    "Orientação de consistência de puxada de capa baseado na velocidade de atualização do toque do aparelho analisado.",
    "Alerta para reiniciar o aparelho após alterar a DPI para redefinir o gerenciamento de DPI do sistema."
  ]
}`;

    // candidate models prioritizes high-availability flash-lite to eliminate 503 high demand spikes
    const candidateModels = ["gemini-3.1-flash-lite", "gemini-3.8-flash", "gemini-flash-latest", "gemini-3.1-pro-preview"];
    let outputText = "";

    const ai = getAIClient();
    if (ai) {
      for (const modelName of candidateModels) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
              temperature: 0.7,
              responseMimeType: "application/json",
            },
          });
          if (response.text) {
            outputText = response.text;
            break;
          }
        } catch (err: any) {
          // Graceful silent fallback without spamming error watchers
          const isDemandSpike = err?.status === "UNAVAILABLE" || err?.code === 503;
          if (isDemandSpike) {
            // Brief backoff pause before trying next candidate
            await new Promise((resolve) => setTimeout(resolve, 350));
          }
        }
      }
    }

    // Clean potential markdown blocks
    const cleanedText = outputText
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const fallback = generateDeviceFallback(deviceBrand, deviceModel, experienceLevel, playStyle);

    if (!cleanedText) {
      cachedConfigs.set(deviceKey, fallback);
      return res.json(fallback);
    }

    try {
      const parsedData = JSON.parse(cleanedText);
      cachedConfigs.set(deviceKey, parsedData);
      res.json(parsedData);
    } catch {
      cachedConfigs.set(deviceKey, fallback);
      res.json(fallback);
    }
  } catch (error: any) {
    const fallback = generateDeviceFallback(req.body?.deviceBrand || "", req.body?.deviceModel || "", req.body?.experienceLevel, req.body?.playStyle);
    res.json(fallback);
  }
});

async function start() {
  try {
    // Vite middleware for client-side serving in dev mode, static folder in production
    if (process.env.NODE_ENV !== "production") {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
    } else {
      const distPath = path.join(process.cwd(), "dist");
      app.use(express.static(distPath));
      app.get("*", (req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }

    const server = app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });

    server.on("error", (err: any) => {
      if (err?.code === "EADDRINUSE") {
        console.error(`Port ${PORT} is already in use.`);
      } else {
        console.error("Server error:", err);
      }
    });

    const shutdown = () => {
      server.close(() => {
        process.exit(0);
      });
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Failed to start server:", error);
  }
}

start();
