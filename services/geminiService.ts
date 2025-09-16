import { GoogleGenAI } from "@google/genai";

// API 키가 없을 때 앱이 충돌하는 것을 방지하기 위해 지연 초기화를 사용합니다.
let ai: GoogleGenAI | null = null;

const getAiInstance = (): GoogleGenAI | null => {
  if (!ai) {
    if (process.env.API_KEY) {
      ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    } else {
      console.warn("API_KEY environment variable not set. AI features will be disabled.");
    }
  }
  return ai;
};


export const generateContentIdeas = async (
  topic: string,
  type: 'Blog' | 'Threads',
  tone: '친근하게' | '전문적으로' | '공감적으로'
): Promise<string> => {
  const aiInstance = getAiInstance();
  if (!aiInstance) {
    return "API 키가 설정되지 않았습니다. AI 기능을 사용하려면 환경 변수에 API_KEY를 설정해주세요.";
  }

  let prompt = '';

  if (type === 'Threads') {
    prompt = `
      당신은 심리상담 및 웰니스 분야의 SNS 마케팅 전문가야. 친구한테 말하듯이 친근하게 알려주는 컨셉이야.
      아래 주제에 대해 Threads에 바로 게시할 수 있는 짧고 간결한 콘텐츠를 만들어줘.

      주제: "${topic}"
      글의 톤앤매너: ${tone}

      **꼭 지켜줘!:**
      - 문장은 5개 이하로 짧게!
      - 각 문장은 번호랑 이모티콘(예: 1️⃣, 2️⃣)으로 시작해줘.
      - 친구가 쉽게 이해하고 공감할 수 있게 써줘.
      - 모든 문장은 '~해', '~거야', '~있어' 같이 친구에게 말하는 듯한 반말로 끝내줘.
      - Threads 글자 수 제한에 맞춰서 아주 간결해야 해.

      **작성 예시 (이런 느낌으로!):**
      1️⃣ 회피성 & 분열성 성격은 수평적 거리감을 통해 타인과 물리적 거리를 둬. 외부 세계보다는 자신만의 세계에 몰입해서 안전함을 추구하는 거야.
      2️⃣ 반면 자기애성 성격은 자신이 더 우월하다는 수직적 거리감을 유지하려고 사람들 사이에 꼭 있어야만 하고, 타인을 계속 평가절하하면서 거대 자기를 키워나가.
      3️⃣ 분열성은 '안전한 자궁으로 돌아가는 환상'으로 불안에서 벗어나고, 자기애성은 '내가 거대해지면 모든 게 해결될 것'이라는 환상으로 살아가는 경향이 있어.
      4️⃣ 이 두 성격 유형은 자신을 보호하는 데 에너지를 다 쏟아서, 정작 자신과 타인에게 진정한 관심을 가질 능력을 잃어버리게 돼.
      5️⃣ 특히 분열성은 외로움을 혼자 견디는 데 익숙하고, 자기애성은 거대 자기를 완성하는 방식으로 외로움을 해결하려고 해.
    `;
  } else { // Blog
    prompt = `
      당신은 심리상담 및 웰니스 분야의 SNS 마케팅 전문가입니다.
      아래 주제에 대해 독자의 관심을 끌 수 있는 블로그 콘텐츠 아이디어를 3가지 제안해주세요.
      
      주제: "${topic}"
      글의 톤앤매너: ${tone}

      각 아이디어는 눈길을 끄는 제목과 간략한 내용(소개, 주요 포인트)을 포함하여 구체적으로 작성해주세요.
      결과는 마크다운 형식으로 번호 목록을 사용하여 깔끔하게 정리해주세요.
    `;
  }


  try {
    const response = await aiInstance.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating content:", error);
    return "콘텐츠 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.";
  }
};