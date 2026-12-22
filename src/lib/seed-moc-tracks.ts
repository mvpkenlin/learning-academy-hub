import {
  loc,
  type Lab,
  type Lesson,
  type LocalizedText,
  type Module,
  type ModuleAccessType,
  type Question,
  type Track,
} from "@/lib/types";

const yt = (id: string) => `https://www.youtube.com/watch?v=${id}`;

const SAMPLE_VIDEOS = [
  "KfHuVpB-yhQ",
  "A3CUJ8dT-Fw",
  "6hwYM9Houzo",
  "6WdlygrI82g",
  "e2IzGORoOG4",
  "4_NJCiEWPb0",
  "HclPnmT9kX8",
  "Q7T8X8iKgW4",
  "zq6FB7Fj5mY",
  "ABlQLcEZUt4",
  "Jn3ywxg8VBA",
  "v2Ei9BEUbm0",
  "Rv2L7VWMPRM",
] as const;

function video(index: number): string {
  return yt(SAMPLE_VIDEOS[index % SAMPLE_VIDEOS.length]);
}

function lesson(input: {
  id: string;
  moduleId: string;
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  videoIndex: number;
  durationLabel: string;
  takeaways: LocalizedText[];
  notes: LocalizedText;
  sortOrder: number;
}): Lesson {
  return {
    id: input.id,
    moduleId: input.moduleId,
    slug: input.slug,
    title: input.title,
    summary: input.summary,
    youtubeUrl: video(input.videoIndex),
    durationLabel: input.durationLabel,
    takeaways: input.takeaways,
    timestamps: [
      {
        time: "00:00",
        label: loc("Why this matters", "為何重要", "为何重要"),
      },
      {
        time: "06:00",
        label: loc("A practical frame", "實用框架", "实用框架"),
      },
    ],
    readingNotes: input.notes,
    sortOrder: input.sortOrder,
  };
}

function lab(input: {
  id: string;
  moduleId: string;
  title: LocalizedText;
  summary: LocalizedText;
  steps: Array<{ id: string; title: LocalizedText; instruction: LocalizedText }>;
}): Lab {
  return {
    id: input.id,
    moduleId: input.moduleId,
    title: input.title,
    summary: input.summary,
    sandboxUrl: "https://ai.azure.com",
    sandboxLabel: loc(
      "Open Azure AI Foundry",
      "開啟 Azure AI Foundry",
      "打开 Azure AI Foundry",
    ),
    steps: input.steps.map((step) => ({
      ...step,
      snippet: null,
      expectedOutput: null,
    })),
  };
}

function question(input: {
  id: string;
  moduleId: string;
  prompt: LocalizedText;
  options: LocalizedText[];
  correctIndex: number;
  explanation: LocalizedText;
  topicTags: string[];
  sortOrder: number;
}): Question {
  return input;
}

function mocModule(input: {
  id: string;
  trackId: string;
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  sortOrder: number;
  accessType: ModuleAccessType;
  priceLabel: string | null;
  lessons: Lesson[];
  lab: Lab;
  questions: Question[];
}): Module {
  return input;
}

export const SEEDED_AI_901_TRACK: Track = {
  id: "track-ai-901",
  slug: "ai-901",
  title: loc(
    "AI-901 · Microsoft Azure AI Fundamentals",
    "AI-901 · Microsoft Azure AI 基礎",
    "AI-901 · Microsoft Azure AI 基础",
  ),
  summary: loc(
    "A sample MOC-style fundamentals track covering AI workloads, responsible AI, machine learning, vision, language, and generative AI.",
    "MOC 風格的基礎樣板軌道，涵蓋 AI 工作負載、負責任 AI、機器學習、視覺、語言與生成式 AI。",
    "MOC 风格的基础样板轨道，涵盖 AI 工作负载、负责任 AI、机器学习、视觉、语言与生成式 AI。",
  ),
  published: true,
  sortOrder: 2,
  modules: [
    mocModule({
      id: "mod-ai901-1",
      trackId: "track-ai-901",
      slug: "ai-workloads-responsible-ai",
      title: loc(
        "AI Workloads, Responsible AI & Core Concepts",
        "AI 工作負載、負責任 AI 與核心概念",
        "AI 工作负载、负责任 AI 与核心概念",
      ),
      summary: loc(
        "Recognise common AI workloads and apply responsible AI checks before a team starts building.",
        "辨識常見 AI 工作負載，並在團隊開始建構前套用負責任 AI 檢查。",
        "识别常见 AI 工作负载，并在团队开始构建前应用负责任 AI 检查。",
      ),
      sortOrder: 1,
      accessType: "FREE",
      priceLabel: null,
      lessons: [
        lesson({
          id: "les-ai901-1-1",
          moduleId: "mod-ai901-1",
          slug: "common-ai-workloads",
          title: loc("Map common AI workloads", "對應常見 AI 工作負載", "对应常见 AI 工作负载"),
          summary: loc(
            "Separate prediction, vision, language, and generative tasks so the right service is chosen later.",
            "把預測、視覺、語言與生成任務分開，之後才能選對服務。",
            "把预测、视觉、语言与生成任务分开，之后才能选对服务。",
          ),
          videoIndex: 0,
          durationLabel: "14 min",
          takeaways: [
            loc("Name the workload before naming a product.", "先說工作負載，再說產品名稱。", "先说工作负载，再说产品名称。"),
            loc("A chatbot is not the same as a forecasting model.", "聊天機械人不等於預測模型。", "聊天机器人不等于预测模型。"),
          ],
          notes: loc(
            "Start with the business question: classify, detect, converse, generate, or forecast.",
            "先由業務問題開始：分類、偵測、對話、生成，還是預測。",
            "先由业务问题开始：分类、检测、对话、生成，还是预测。",
          ),
          sortOrder: 1,
        }),
        lesson({
          id: "les-ai901-1-2",
          moduleId: "mod-ai901-1",
          slug: "responsible-ai-checks",
          title: loc("Responsible AI checks that teams can run", "團隊可執行的負責任 AI 檢查", "团队可执行的负责任 AI 检查"),
          summary: loc(
            "Use fairness, reliability, privacy, inclusiveness, transparency, and accountability as a review list.",
            "以公平、可靠、私隱、共融、透明與問責作為覆核清單。",
            "以公平、可靠、隐私、包容、透明与问责作为复核清单。",
          ),
          videoIndex: 1,
          durationLabel: "16 min",
          takeaways: [
            loc("Write who is affected and who can appeal a decision.", "寫下誰受影響，以及誰可以申訴決定。", "写下谁受影响，以及谁可以申诉决定。"),
            loc("Keep a human owner for high-impact outcomes.", "高影響結果要保留人工負責人。", "高影响结果要保留人工负责人。"),
          ],
          notes: loc(
            "Responsible AI is a delivery habit, not a slide at the end of a project.",
            "負責任 AI 是交付習慣，不是專案結尾的一張投影片。",
            "负责任 AI 是交付习惯，不是项目结尾的一张幻灯片。",
          ),
          sortOrder: 2,
        }),
        lesson({
          id: "les-ai901-1-3",
          moduleId: "mod-ai901-1",
          slug: "choose-ai-approach",
          title: loc("Choose a suitable AI approach", "選擇合適的 AI 做法", "选择合适的 AI 做法"),
          summary: loc(
            "Decide when rules, classic machine learning, or a generative model is the better first step.",
            "判斷何時規則、傳統機器學習或生成式模型才是較佳起步。",
            "判断何时规则、传统机器学习或生成式模型才是较佳起步。",
          ),
          videoIndex: 2,
          durationLabel: "12 min",
          takeaways: [
            loc("If the rule is stable, start with a rule.", "規則穩定，就先用規則。", "规则稳定，就先用规则。"),
            loc("Use generative AI when the output is language or media, then review it.", "輸出是語言或媒體時才用生成式 AI，然後覆核。", "输出是语言或媒体时才用生成式 AI，然后复核。"),
          ],
          notes: loc(
            "The cheapest correct approach is usually the one a teammate can explain.",
            "最便宜且正確的做法，通常是同事能解釋的那一種。",
            "最便宜且正确的做法，通常是同事能解释的那一种。",
          ),
          sortOrder: 3,
        }),
      ],
      lab: lab({
        id: "lab-ai901-1",
        moduleId: "mod-ai901-1",
        title: loc("Match a scenario to a workload", "把情境對應到工作負載", "把情境对应到工作负载"),
        summary: loc(
          "Practise naming the AI workload and a responsible AI check for a sample request.",
          "練習為樣本稿件命名 AI 工作負載，並加上負責任 AI 檢查。",
          "练习为样本请求命名 AI 工作负载，并加上负责任 AI 检查。",
        ),
        steps: [
          {
            id: "ai901-1-step-1",
            title: loc("Name the workload", "命名工作負載", "命名工作负载"),
            instruction: loc(
              "A support team wants to group tickets by topic. Write the workload name and why it is not a generative-only task.",
              "支援團隊想按主題把工單分組。寫下工作負載名稱，以及為何這不只是生成任務。",
              "支持团队想按主题把工单分组。写下工作负载名称，以及为何这不只是生成任务。",
            ),
          },
          {
            id: "ai901-1-step-2",
            title: loc("Add a responsible AI check", "加入負責任 AI 檢查", "加入负责任 AI 检查"),
            instruction: loc(
              "List one fairness or privacy risk and the human review that would catch it.",
              "列出一項公平或私隱風險，以及能發現它的人工覆核。",
              "列出一项公平或隐私风险，以及能发现它的人工复核。",
            ),
          },
        ],
      }),
      questions: [
        question({
          id: "q-ai901-1-1",
          moduleId: "mod-ai901-1",
          prompt: loc(
            "A retailer wants to predict next week's store demand. Which workload is the best first label?",
            "零售商想預測下週門市需求。哪個工作負載是最佳的第一個標籤？",
            "零售商想预测下周门店需求。哪个工作负载是最佳的第一个标签？",
          ),
          options: [
            loc("Image classification", "影像分類", "图像分类"),
            loc("Forecasting / regression", "預測／迴歸", "预测／回归"),
            loc("Speech synthesis", "語音合成", "语音合成"),
            loc("Conversational greeting only", "只做對話問候", "只做对话问候"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Demand prediction is a numeric forecasting workload, not a vision or speech task.",
            "需求預測是數值預測工作負載，不是視覺或語音任務。",
            "需求预测是数值预测工作负载，不是视觉或语音任务。",
          ),
          topicTags: ["workloads", "forecasting"],
          sortOrder: 1,
        }),
        question({
          id: "q-ai901-1-2",
          moduleId: "mod-ai901-1",
          prompt: loc(
            "Which practice best supports responsible AI for a hiring assistant?",
            "哪一種做法最能支援招聘助理的負責任 AI？",
            "哪一种做法最能支持招聘助理的负责任 AI？",
          ),
          options: [
            loc("Hide the scoring rules from candidates and recruiters.", "向應徵者與招聘人員隱藏評分規則。", "向应聘者与招聘人员隐藏评分规则。"),
            loc("Keep a human reviewer, document the decision factors, and offer an appeal path.", "保留人工覆核、記錄決定因素，並提供申訴途徑。", "保留人工复核、记录决定因素，并提供申诉途径。"),
            loc("Train only on last year's successful hires with no review.", "只用不經覆核的去年成功招聘資料訓練。", "只用未经复核的去年成功招聘资料训练。"),
            loc("Let the model send offers automatically.", "讓模型自動發出聘書。", "让模型自动发出聘书。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "High-impact decisions need transparency, human ownership, and a way to challenge the outcome.",
            "高影響決定需要透明、人工負責，以及挑戰結果的途徑。",
            "高影响决定需要透明、人工负责，以及挑战结果的途径。",
          ),
          topicTags: ["responsible-ai", "accountability"],
          sortOrder: 2,
        }),
        question({
          id: "q-ai901-1-3",
          moduleId: "mod-ai901-1",
          prompt: loc(
            "When is a simple business rule often better than a generative model?",
            "何時簡單業務規則往往比生成式模型更好？",
            "何时简单业务规则往往比生成式模型更好？",
          ),
          options: [
            loc("When the decision is stable, auditable, and already written as policy.", "當決定穩定、可審計，而且已經寫成政策。", "当决定稳定、可审计，而且已经写成政策。"),
            loc("When the team wants surprising creative copy.", "當團隊想要出人意表的創意文案。", "当团队想要出人意表的创意文案。"),
            loc("When nobody can describe the desired output.", "當沒有人能描述想要的輸出。", "当没有人能描述想要的输出。"),
            loc("When the input is a photo of a damaged parcel.", "當輸入是損壞包裹的相片。", "当输入是损坏包裹的相片。"),
          ],
          correctIndex: 0,
          explanation: loc(
            "Stable policy decisions are easier to explain and test as rules.",
            "穩定的政策決定，用規則更容易解釋與測試。",
            "稳定的政策决定，用规则更容易解释与测试。",
          ),
          topicTags: ["approach", "rules"],
          sortOrder: 3,
        }),
        question({
          id: "q-ai901-1-4",
          moduleId: "mod-ai901-1",
          prompt: loc(
            "What should a team capture before collecting customer chat logs for an AI prototype?",
            "團隊在收集客戶對話紀錄做 AI 原型前，應先記下甚麼？",
            "团队在收集客户对话记录做 AI 原型前，应先记下什么？",
          ),
          options: [
            loc("Only the model name.", "只記模型名稱。", "只记模型名称。"),
            loc("The purpose, data owners, retention, and who may see the logs.", "用途、資料擁有者、保留期限，以及誰可以查看紀錄。", "用途、资料拥有者、保留期限，以及谁可以查看记录。"),
            loc("A public download link for the raw logs.", "原始紀錄的公開下載連結。", "原始记录的公开下载链接。"),
            loc("Nothing, because prototypes are exempt.", "甚麼都不用，因為原型可豁免。", "什么都不用，因为原型可豁免。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Privacy starts with purpose, ownership, and access limits, even in a prototype.",
            "私隱由用途、擁有權與存取限制開始，原型也不例外。",
            "隐私由用途、拥有权与访问限制开始，原型也不例外。",
          ),
          topicTags: ["privacy", "responsible-ai"],
          sortOrder: 4,
        }),
      ],
    }),
    mocModule({
      id: "mod-ai901-2",
      trackId: "track-ai-901",
      slug: "machine-learning-foundry",
      title: loc(
        "Machine Learning & Azure AI Foundry Foundations",
        "機器學習與 Azure AI Foundry 基礎",
        "机器学习与 Azure AI Foundry 基础",
      ),
      summary: loc(
        "Learn training versus inference, evaluation basics, and how a Foundry project is organised.",
        "學習訓練與推論的分別、評估基礎，以及 Foundry 專案如何組織。",
        "学习训练与推理的分别、评估基础，以及 Foundry 项目如何组织。",
      ),
      sortOrder: 2,
      accessType: "PAID",
      priceLabel: "HK$800",
      lessons: [
        lesson({
          id: "les-ai901-2-1",
          moduleId: "mod-ai901-2",
          slug: "training-vs-inference",
          title: loc("Training versus inference", "訓練與推論", "训练与推理"),
          summary: loc(
            "See why labelled examples, a held-out test set, and a deployed endpoint are different jobs.",
            "了解為何標註樣本、保留測試集與已部署端點是不同工作。",
            "了解为何标注样本、保留测试集与已部署端点是不同工作。",
          ),
          videoIndex: 3,
          durationLabel: "15 min",
          takeaways: [
            loc("Training learns from examples; inference scores a new case.", "訓練從例子學習；推論為新個案評分。", "训练从例子学习；推理为新个案评分。"),
            loc("Never judge a model only on the data it trained on.", "不要只用訓練資料評核模型。", "不要只用训练资料评核模型。"),
          ],
          notes: loc(
            "Keep a test set aside before anyone tunes prompts or hyperparameters.",
            "在任何人調整提示或超參數前，先留起測試集。",
            "在任何人调整提示或超参数前，先留起测试集。",
          ),
          sortOrder: 1,
        }),
        lesson({
          id: "les-ai901-2-2",
          moduleId: "mod-ai901-2",
          slug: "foundry-project-tour",
          title: loc("Tour an Azure AI Foundry project", "巡覽 Azure AI Foundry 專案", "巡览 Azure AI Foundry 项目"),
          summary: loc(
            "Identify hubs, projects, model catalog entries, and deployments without mixing environments.",
            "辨識中樞、專案、模型目錄與部署，避免混淆環境。",
            "识别中枢、项目、模型目录与部署，避免混淆环境。",
          ),
          videoIndex: 4,
          durationLabel: "18 min",
          takeaways: [
            loc("A project groups models, data connections, and evaluations.", "專案把模型、資料連線與評估放在一起。", "项目把模型、数据连接与评估放在一起。"),
            loc("Name deployments by environment, not by a person's laptop.", "部署應按環境命名，而不是按某人的電腦。", "部署应按环境命名，而不是按某人的电脑。"),
          ],
          notes: loc(
            "Treat Foundry like a workshop: catalog, experiment, evaluate, then deploy.",
            "把 Foundry 當成工作室：目錄、實驗、評估，然後部署。",
            "把 Foundry 当成工作室：目录、实验、评估，然后部署。",
          ),
          sortOrder: 2,
        }),
      ],
      lab: lab({
        id: "lab-ai901-2",
        moduleId: "mod-ai901-2",
        title: loc("Sketch a Foundry experiment plan", "草擬 Foundry 實驗計劃", "草拟 Foundry 实验计划"),
        summary: loc(
          "Write the dataset, metric, and deploy decision for a small classification idea.",
          "為小型分類點子寫下資料集、指標與部署決定。",
          "为小型分类点子写下数据集、指标与部署决定。",
        ),
        steps: [
          {
            id: "ai901-2-step-1",
            title: loc("Define the label", "定義標籤", "定义标签"),
            instruction: loc(
              "Choose a yes/no label a reviewer could apply consistently, such as 'needs urgent callback'.",
              "選擇覆核者能一致套用的是／否標籤，例如「需要緊急回電」。",
              "选择复核者能一致应用的是／否标签，例如「需要紧急回电」。",
            ),
          },
          {
            id: "ai901-2-step-2",
            title: loc("Pick a metric and a stop rule", "挑選指標與停止規則", "挑选指标与停止规则"),
            instruction: loc(
              "Write one metric and the minimum score required before a pilot deployment.",
              "寫下一個指標，以及試點部署前所需的最低分數。",
              "写下一个指标，以及试点部署前所需的最低分数。",
            ),
          },
        ],
      }),
      questions: [
        question({
          id: "q-ai901-2-1",
          moduleId: "mod-ai901-2",
          prompt: loc(
            "What is the main difference between training and inference?",
            "訓練與推論的主要分別是甚麼？",
            "训练与推理的主要分别是什么？",
          ),
          options: [
            loc("Training scores live traffic; inference only draws charts.", "訓練為即時流量評分；推論只畫圖表。", "训练为实时流量评分；推理只画图表。"),
            loc("Training learns from labelled examples; inference applies the model to a new case.", "訓練從標註例子學習；推論把模型套用到新個案。", "训练从标注例子学习；推理把模型应用到新个案。"),
            loc("They are two names for the same step.", "兩者是同一步驟的兩個名稱。", "两者是同一步骤的两个名称。"),
            loc("Inference always retrains the model.", "推論一定會重新訓練模型。", "推理一定会重新训练模型。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Training builds the model; inference uses it on new inputs.",
            "訓練建立模型；推論把它用在新輸入上。",
            "训练建立模型；推理把它用在新输入上。",
          ),
          topicTags: ["ml", "inference"],
          sortOrder: 1,
        }),
        question({
          id: "q-ai901-2-2",
          moduleId: "mod-ai901-2",
          prompt: loc(
            "Why keep a held-out test set?",
            "為何要保留測試集？",
            "为何要保留测试集？",
          ),
          options: [
            loc("To make the training file smaller only.", "只為讓訓練檔變小。", "只为让训练文件变小。"),
            loc("To estimate how the model behaves on unseen examples.", "用來估計模型在未見過例子上的表現。", "用来估计模型在未见过例子上的表现。"),
            loc("To store production passwords.", "用來存放正式環境密碼。", "用来存放正式环境密码。"),
            loc("To replace evaluation metrics.", "用來取代評估指標。", "用来取代评估指标。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "A held-out set is the fairest simple check that the model generalises.",
            "保留測試集，是檢查模型能否推廣的最簡單公平方法。",
            "保留测试集，是检查模型能否推广的最简单公平方法。",
          ),
          topicTags: ["evaluation", "ml"],
          sortOrder: 2,
        }),
        question({
          id: "q-ai901-2-3",
          moduleId: "mod-ai901-2",
          prompt: loc(
            "What belongs in an Azure AI Foundry project rather than a personal notebook only?",
            "甚麼應放在 Azure AI Foundry 專案，而不只放在個人筆記本？",
            "什么应放在 Azure AI Foundry 项目，而不只放在个人笔记本？",
          ),
          options: [
            loc("Shared model deployments, data connections, and evaluation runs.", "共用的模型部署、資料連線與評估執行。", "共享的模型部署、数据连接与评估运行。"),
            loc("A teammate's private password list.", "同事的私人密碼清單。", "同事的私人密码清单。"),
            loc("Unrelated holiday photos.", "無關的假期相片。", "无关的假期相片。"),
            loc("Only the marketing slogan.", "只有市場宣傳口號。", "只有市场宣传口号。"),
          ],
          correctIndex: 0,
          explanation: loc(
            "A Foundry project is the shared workspace for models, data, and evaluation.",
            "Foundry 專案是模型、資料與評估的共用工作區。",
            "Foundry 项目是模型、数据与评估的共享工作区。",
          ),
          topicTags: ["foundry", "projects"],
          sortOrder: 3,
        }),
      ],
    }),
    mocModule({
      id: "mod-ai901-3",
      trackId: "track-ai-901",
      slug: "vision-and-language",
      title: loc(
        "Computer Vision & Natural Language Processing",
        "電腦視覺與自然語言處理",
        "计算机视觉与自然语言处理",
      ),
      summary: loc(
        "Recognise vision and language workloads, and review model output before it reaches customers.",
        "辨識視覺與語言工作負載，並在模型輸出到達客戶前覆核。",
        "识别视觉与语言工作负载，并在模型输出到达客户前复核。",
      ),
      sortOrder: 3,
      accessType: "PAID",
      priceLabel: "HK$800",
      lessons: [
        lesson({
          id: "les-ai901-3-1",
          moduleId: "mod-ai901-3",
          slug: "vision-workloads",
          title: loc("Computer vision workloads", "電腦視覺工作負載", "计算机视觉工作负载"),
          summary: loc(
            "Distinguish classification, detection, OCR, and captioning with everyday examples.",
            "用日常例子分辨分類、偵測、OCR 與描述。",
            "用日常例子分辨分类、检测、OCR 与描述。",
          ),
          videoIndex: 5,
          durationLabel: "14 min",
          takeaways: [
            loc("Detection finds objects and locations; classification labels the whole image.", "偵測找出物件與位置；分類為整張圖貼標籤。", "检测找出对象与位置；分类为整张图贴标签。"),
            loc("OCR is the right first step for scanned forms.", "掃描表格的第一步應是 OCR。", "扫描表格的第一步应是 OCR。"),
          ],
          notes: loc(
            "Ask whether the user needs a label, a box, extracted text, or a sentence.",
            "先問使用者需要標籤、方框、抽出文字，還是一句描述。",
            "先问用户需要标签、方框、抽出文字，还是一句描述。",
          ),
          sortOrder: 1,
        }),
        lesson({
          id: "les-ai901-3-2",
          moduleId: "mod-ai901-3",
          slug: "language-workloads",
          title: loc("Language workloads", "語言工作負載", "语言工作负载"),
          summary: loc(
            "Cover sentiment, entity extraction, translation, and question answering with review habits.",
            "涵蓋情感、實體抽取、翻譯與問答，並建立覆核習慣。",
            "涵盖情感、实体抽取、翻译与问答，并建立复核习惯。",
          ),
          videoIndex: 6,
          durationLabel: "15 min",
          takeaways: [
            loc("Entity extraction pulls names, dates, and amounts from text.", "實體抽取從文字取出名稱、日期與金額。", "实体抽取从文字取出名称、日期与金额。"),
            loc("Always sample translations and sentiment labels before go-live.", "上線前一定要抽樣檢查翻譯與情感標籤。", "上线前一定要抽样检查翻译与情感标签。"),
          ],
          notes: loc(
            "Language models can be fluent and still extract the wrong invoice total.",
            "語言模型可以很流暢，但仍抽出錯誤的發票總額。",
            "语言模型可以很流畅，但仍抽出错误的发票总额。",
          ),
          sortOrder: 2,
        }),
      ],
      lab: lab({
        id: "lab-ai901-3",
        moduleId: "mod-ai901-3",
        title: loc("Design a document and image intake", "設計文件與影像收件流程", "设计文档与图像收件流程"),
        summary: loc(
          "Choose vision or language steps for a claims inbox that receives photos and PDFs.",
          "為同時收到相片與 PDF 的索償收件匣，選擇視覺或語言步驟。",
          "为同时收到相片与 PDF 的索赔收件箱，选择视觉或语言步骤。",
        ),
        steps: [
          {
            id: "ai901-3-step-1",
            title: loc("Split the inputs", "分開輸入", "分开输入"),
            instruction: loc(
              "List which files need OCR, which need object detection, and which are already text.",
              "列出哪些檔案需要 OCR、哪些需要物件偵測，以及哪些已經是文字。",
              "列出哪些文件需要 OCR、哪些需要对象检测，以及哪些已经是文字。",
            ),
          },
          {
            id: "ai901-3-step-2",
            title: loc("Add a review sample", "加入覆核抽樣", "加入复核抽样"),
            instruction: loc(
              "Write how many extracted fields a person will check on day one.",
              "寫下第一天會有多少抽出欄位由人檢查。",
              "写下第一天会有多少抽出字段由人检查。",
            ),
          },
        ],
      }),
      questions: [
        question({
          id: "q-ai901-3-1",
          moduleId: "mod-ai901-3",
          prompt: loc(
            "A warehouse wants boxes drawn around damaged cartons in photos. Which vision workload is this?",
            "倉庫想在相片中為損壞紙箱畫框。這是哪一種視覺工作負載？",
            "仓库想在相片中为损坏纸箱画框。这是哪一种视觉工作负载？",
          ),
          options: [
            loc("Sentiment analysis", "情感分析", "情感分析"),
            loc("Object detection", "物件偵測", "对象检测"),
            loc("Speech translation", "語音翻譯", "语音翻译"),
            loc("Only image classification of the whole photo", "只為整張相片做影像分類", "只为整张相片做图像分类"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Drawing boxes around items is object detection, not a whole-image label.",
            "為物件畫框是物件偵測，不是整張圖的標籤。",
            "为对象画框是对象检测，不是整张图的标签。",
          ),
          topicTags: ["vision", "detection"],
          sortOrder: 1,
        }),
        question({
          id: "q-ai901-3-2",
          moduleId: "mod-ai901-3",
          prompt: loc(
            "Which language task extracts invoice numbers and due dates from email text?",
            "哪一種語言任務會從電郵文字抽出發票號碼與到期日？",
            "哪一种语言任务会从邮件文字抽出发票号码与到期日？",
          ),
          options: [
            loc("Named entity recognition", "命名實體識別", "命名实体识别"),
            loc("Image captioning", "影像描述", "图像描述"),
            loc("Object detection", "物件偵測", "对象检测"),
            loc("Only text-to-speech", "只有文字轉語音", "只有文字转语音"),
          ],
          correctIndex: 0,
          explanation: loc(
            "Named entity recognition finds structured fields such as IDs and dates.",
            "命名實體識別會找出編號與日期等結構化欄位。",
            "命名实体识别会找出编号与日期等结构化字段。",
          ),
          topicTags: ["nlp", "entities"],
          sortOrder: 2,
        }),
        question({
          id: "q-ai901-3-3",
          moduleId: "mod-ai901-3",
          prompt: loc(
            "What is a sensible first check after OCR on scanned claim forms?",
            "掃描索償表完成 OCR 後，合理的第一步檢查是甚麼？",
            "扫描索赔表完成 OCR 后，合理的第一步检查是什么？",
          ),
          options: [
            loc("Publish every extracted field immediately.", "立即發佈所有抽出欄位。", "立即发布所有抽出字段。"),
            loc("Sample the extracted policy numbers and amounts against the original scan.", "把抽出的保單號碼與金額，對照原始掃描抽樣核對。", "把抽出的保单号码与金额，对照原始扫描抽样核对。"),
            loc("Delete the original scans.", "刪除原始掃描。", "删除原始扫描。"),
            loc("Translate the form into five languages first.", "先把表格譯成五種語言。", "先把表格译成五种语言。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "OCR mistakes on IDs and amounts are costly, so sample against the source.",
            "OCR 在編號與金額上的錯誤代價高，所以要對照來源抽樣。",
            "OCR 在编号与金额上的错误代价高，所以要对照来源抽样。",
          ),
          topicTags: ["ocr", "review"],
          sortOrder: 3,
        }),
        question({
          id: "q-ai901-3-4",
          moduleId: "mod-ai901-3",
          prompt: loc(
            "When should a team avoid using sentiment labels as the only escalation rule?",
            "團隊何時不應只用情感標籤作為升級規則？",
            "团队何时不应只用情感标签作为升级规则？",
          ),
          options: [
            loc("When a sarcastic or mixed-language message could be scored incorrectly.", "當諷刺或混合語言訊息可能被錯誤評分。", "当讽刺或混合语言消息可能被错误评分。"),
            loc("When the dashboard colour is blue.", "當儀表板顏色是藍色。", "当仪表板颜色是蓝色。"),
            loc("When the message is shorter than five words and already reviewed.", "當訊息少於五個字而且已經覆核。", "当消息少于五个字而且已经复核。"),
            loc("Never — sentiment is always exact.", "永不 — 情感分析永遠準確。", "永不 — 情感分析永远准确。"),
          ],
          correctIndex: 0,
          explanation: loc(
            "Sentiment is a signal, not a sole decision, especially with sarcasm or mixed language.",
            "情感是訊號，不是唯一決定，尤其遇到諷刺或混合語言。",
            "情感是信号，不是唯一决定，尤其遇到讽刺或混合语言。",
          ),
          topicTags: ["sentiment", "review"],
          sortOrder: 4,
        }),
      ],
    }),
    mocModule({
      id: "mod-ai901-4",
      trackId: "track-ai-901",
      slug: "generative-ai-copilot",
      title: loc(
        "Generative AI & Copilot Fundamentals",
        "生成式 AI 與 Copilot 基礎",
        "生成式 AI 与 Copilot 基础",
      ),
      summary: loc(
        "Understand generative models, copilot prompting, grounding, and safe review habits.",
        "理解生成式模型、Copilot 提示、接地資料與安全覆核習慣。",
        "理解生成式模型、Copilot 提示、接地资料与安全复核习惯。",
      ),
      sortOrder: 4,
      accessType: "PAID",
      priceLabel: "HK$800",
      lessons: [
        lesson({
          id: "les-ai901-4-1",
          moduleId: "mod-ai901-4",
          slug: "how-generative-models-work",
          title: loc("How generative models produce answers", "生成式模型如何產生答案", "生成式模型如何产生答案"),
          summary: loc(
            "See tokens, prompts, and why fluent text still needs a fact check.",
            "了解詞元、提示，以及為何流暢文字仍需要事實核對。",
            "了解词元、提示，以及为何流畅文字仍需要事实核对。",
          ),
          videoIndex: 7,
          durationLabel: "16 min",
          takeaways: [
            loc("A generative model predicts likely next tokens, not guaranteed truth.", "生成式模型預測可能的下一個詞元，並不保證真實。", "生成式模型预测可能的下一个词元，并不保证真实。"),
            loc("Give the task, audience, and constraints in the prompt.", "在提示中寫明任務、對象與限制。", "在提示中写明任务、对象与限制。"),
          ],
          notes: loc(
            "Treat the first draft as a starting point, then verify names, numbers, and policy.",
            "把第一稿當起點，再核對名稱、數字與政策。",
            "把第一稿当起点，再核对名称、数字与政策。",
          ),
          sortOrder: 1,
        }),
        lesson({
          id: "les-ai901-4-2",
          moduleId: "mod-ai901-4",
          slug: "copilot-grounding-safety",
          title: loc("Copilot grounding and safety", "Copilot 接地與安全", "Copilot 接地与安全"),
          summary: loc(
            "Ground answers in approved files and keep sensitive data out of public chats.",
            "讓答案依據已核准檔案，並避免把敏感資料放入公開對話。",
            "让答案依据已核准文件，并避免把敏感资料放入公开对话。",
          ),
          videoIndex: 8,
          durationLabel: "14 min",
          takeaways: [
            loc("Grounding reduces guesswork by pointing the model at approved sources.", "接地透過指向已核准來源，減少模型猜測。", "接地通过指向已核准来源，减少模型猜测。"),
            loc("A copilot still needs a person to accept customer-facing text.", "Copilot 的對外文字仍需由人接受。", "Copilot 的对外文字仍需由人接受。"),
          ],
          notes: loc(
            "If the source is missing, the copilot should say so instead of inventing a policy.",
            "如果缺少來源，Copilot 應說明，而不是虛構政策。",
            "如果缺少来源，Copilot 应说明，而不是虚构政策。",
          ),
          sortOrder: 2,
        }),
      ],
      lab: lab({
        id: "lab-ai901-4",
        moduleId: "mod-ai901-4",
        title: loc("Draft a copilot usage card", "草擬 Copilot 使用卡", "草拟 Copilot 使用卡"),
        summary: loc(
          "Write allowed tasks, banned data, and the review step for a team copilot.",
          "為團隊 Copilot 寫下允許任務、禁止資料與覆核步驟。",
          "为团队 Copilot 写下允许任务、禁止资料与复核步骤。",
        ),
        steps: [
          {
            id: "ai901-4-step-1",
            title: loc("List allowed tasks", "列出允許任務", "列出允许任务"),
            instruction: loc(
              "Write two tasks the copilot may draft, such as meeting notes or a first-reply outline.",
              "寫下兩項 Copilot 可以起草的任務，例如會議紀錄或首次回覆大綱。",
              "写下两项 Copilot 可以起草的任务，例如会议记录或首次回复大纲。",
            ),
          },
          {
            id: "ai901-4-step-2",
            title: loc("Name the review rule", "寫下覆核規則", "写下复核规则"),
            instruction: loc(
              "State who checks customer-facing text and which data must never be pasted.",
              "寫明誰檢查對外文字，以及哪些資料絕不可貼上。",
              "写明谁检查对外文字，以及哪些资料绝不可贴上。",
            ),
          },
        ],
      }),
      questions: [
        question({
          id: "q-ai901-4-1",
          moduleId: "mod-ai901-4",
          prompt: loc(
            "Why can a fluent generative answer still be wrong?",
            "為何流暢的生成答案仍可能是錯的？",
            "为何流畅的生成答案仍可能是错的？",
          ),
          options: [
            loc("Because the model predicts likely text, not a verified fact lookup.", "因為模型預測可能的文字，而不是已核實的事實查詢。", "因为模型预测可能的文字，而不是已核实的事实查询。"),
            loc("Because fluent answers are always copied from a database.", "因為流暢答案一定是從資料庫複製。", "因为流畅答案一定是从数据库复制。"),
            loc("Because grammar checks guarantee truth.", "因為文法檢查能保證真實。", "因为语法检查能保证真实。"),
            loc("Because longer answers cannot contain errors.", "因為較長答案不可能有錯。", "因为较长答案不可能有错。"),
          ],
          correctIndex: 0,
          explanation: loc(
            "Fluency is not evidence. Check facts, numbers, and policy against a source.",
            "流暢不是證據。要對照來源核對事實、數字與政策。",
            "流畅不是证据。要对照来源核对事实、数字与政策。",
          ),
          topicTags: ["generative-ai", "review"],
          sortOrder: 1,
        }),
        question({
          id: "q-ai901-4-2",
          moduleId: "mod-ai901-4",
          prompt: loc(
            "What does grounding a copilot usually mean?",
            "為 Copilot 做接地，通常是指甚麼？",
            "为 Copilot 做接地，通常是指什么？",
          ),
          options: [
            loc("Letting it browse any public page without limits.", "讓它無限制瀏覽任何公開網頁。", "让它无限制浏览任何公开网页。"),
            loc("Pointing it at approved documents so answers can cite those sources.", "把它指向已核准文件，讓答案可以引用那些來源。", "把它指向已核准文档，让答案可以引用那些来源。"),
            loc("Turning off all human review.", "關閉所有人工覆核。", "关闭所有人工复核。"),
            loc("Storing passwords in the prompt.", "把密碼存在提示中。", "把密码存在提示中。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Grounding ties answers to approved sources instead of model memory alone.",
            "接地把答案連到已核准來源，而不只靠模型記憶。",
            "接地把答案连到已核准来源，而不只靠模型记忆。",
          ),
          topicTags: ["grounding", "copilot"],
          sortOrder: 2,
        }),
        question({
          id: "q-ai901-4-3",
          moduleId: "mod-ai901-4",
          prompt: loc(
            "Which data should stay out of a public generative chat?",
            "哪些資料不應放入公開生成式對話？",
            "哪些资料不应放入公开生成式对话？",
          ),
          options: [
            loc("A published product brochure.", "已公開的產品小冊子。", "已公开的产品小册子。"),
            loc("Customer IDs, medical details, or unreleased financials.", "客戶編號、醫療細節或未公開財務資料。", "客户编号、医疗细节或未公开财务资料。"),
            loc("A public holiday calendar.", "公開假期曆。", "公开假期历。"),
            loc("The company website URL.", "公司網站網址。", "公司网站网址。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Sensitive or confidential data needs an approved, governed tool.",
            "敏感或機密資料需要經批准、受管治的工具。",
            "敏感或机密资料需要经批准、受管治的工具。",
          ),
          topicTags: ["privacy", "safety"],
          sortOrder: 3,
        }),
      ],
    }),
  ],
};

export const SEEDED_AI_103_TRACK: Track = {
  id: "track-ai-103",
  slug: "ai-103",
  title: loc(
    "AI-103 · Designing and Implementing an Azure AI Solution",
    "AI-103 · 設計與實作 Azure AI 方案",
    "AI-103 · 设计与实现 Azure AI 方案",
  ),
  summary: loc(
    "A sample MOC-style implementation track covering provisioning, generative apps with RAG, agents, and production operations.",
    "MOC 風格的實作樣板軌道，涵蓋佈建、結合 RAG 的生成式應用、代理與正式環境營運。",
    "MOC 风格的实现样板轨道，涵盖预配、结合 RAG 的生成式应用、代理与正式环境运营。",
  ),
  published: true,
  sortOrder: 3,
  modules: [
    mocModule({
      id: "mod-ai103-1",
      trackId: "track-ai-103",
      slug: "planning-provisioning",
      title: loc(
        "Planning & Provisioning Azure AI Services",
        "規劃與佈建 Azure AI 服務",
        "规划与预配 Azure AI 服务",
      ),
      summary: loc(
        "Plan the solution shape, choose services, and provision identities without leaking keys.",
        "規劃方案形態、選擇服務，並在不洩漏金鑰的情況下佈建身份。",
        "规划方案形态、选择服务，并在不泄漏密钥的情况下预配身份。",
      ),
      sortOrder: 1,
      accessType: "FREE",
      priceLabel: null,
      lessons: [
        lesson({
          id: "les-ai103-1-1",
          moduleId: "mod-ai103-1",
          slug: "solution-planning",
          title: loc("Plan an Azure AI solution", "規劃 Azure AI 方案", "规划 Azure AI 方案"),
          summary: loc(
            "Capture users, data sources, latency, and review owners before creating resources.",
            "建立資源前，先記下使用者、資料來源、延遲與覆核負責人。",
            "创建资源前，先记下用户、数据来源、延迟与复核负责人。",
          ),
          videoIndex: 9,
          durationLabel: "15 min",
          takeaways: [
            loc("Write the success metric before picking a SKU.", "先寫成功指標，再選 SKU。", "先写成功指标，再选 SKU。"),
            loc("Separate prototype, test, and production subscriptions or resource groups.", "把原型、測試與正式環境的訂閱或資源群組分開。", "把原型、测试与正式环境的订阅或资源组分隔。"),
          ],
          notes: loc(
            "A one-page plan prevents a Foundry project from becoming an unowned experiment.",
            "一頁計劃可避免 Foundry 專案變成沒有負責人的實驗。",
            "一页计划可避免 Foundry 项目变成没有负责人的实验。",
          ),
          sortOrder: 1,
        }),
        lesson({
          id: "les-ai103-1-2",
          moduleId: "mod-ai103-1",
          slug: "provision-and-identity",
          title: loc("Provision services and identities", "佈建服務與身份", "预配服务与身份"),
          summary: loc(
            "Create resources with managed identity, Key Vault, and least-privilege roles.",
            "以受控身份、Key Vault 與最小權限角色建立資源。",
            "以托管身份、Key Vault 与最小权限角色创建资源。",
          ),
          videoIndex: 10,
          durationLabel: "17 min",
          takeaways: [
            loc("Prefer managed identity over keys in application settings.", "應用程式設定應優先使用受控身份，而不是金鑰。", "应用程序设置应优先使用托管身份，而不是密钥。"),
            loc("Rotate secrets and never commit them to source control.", "輪替密鑰，絕不要提交到原始碼控制。", "轮换机密，绝不要提交到源代码控制。"),
          ],
          notes: loc(
            "If a demo needs a key, put it in Key Vault and give the app a role, not a copied secret.",
            "如果示範需要金鑰，把它放進 Key Vault，並給應用程式角色，而不是複製密鑰。",
            "如果演示需要密钥，把它放进 Key Vault，并给应用程序角色，而不是复制机密。",
          ),
          sortOrder: 2,
        }),
      ],
      lab: lab({
        id: "lab-ai103-1",
        moduleId: "mod-ai103-1",
        title: loc("Write a provisioning checklist", "撰寫佈建檢查清單", "编写预配检查清单"),
        summary: loc(
          "List the resources, identities, and owners needed for a first Azure AI environment.",
          "列出第一個 Azure AI 環境所需的資源、身份與負責人。",
          "列出第一个 Azure AI 环境所需的资源、身份与负责人。",
        ),
        steps: [
          {
            id: "ai103-1-step-1",
            title: loc("Name the resources", "命名資源", "命名资源"),
            instruction: loc(
              "List the resource group, Foundry project, and search or storage account you would create.",
              "列出你會建立的資源群組、Foundry 專案，以及搜尋或儲存體帳戶。",
              "列出你会创建的资源组、Foundry 项目，以及搜索或存储账户。",
            ),
          },
          {
            id: "ai103-1-step-2",
            title: loc("Assign identity", "指派身份", "分配身份"),
            instruction: loc(
              "Write which managed identity calls the model and where secrets would live.",
              "寫下哪個受控身份呼叫模型，以及密鑰會存放在哪裡。",
              "写下哪个托管身份调用模型，以及机密会存放在哪里。",
            ),
          },
        ],
      }),
      questions: [
        question({
          id: "q-ai103-1-1",
          moduleId: "mod-ai103-1",
          prompt: loc(
            "What should a team write before creating Azure AI resources?",
            "團隊在建立 Azure AI 資源前應先寫下甚麼？",
            "团队在创建 Azure AI 资源前应先写下什么？",
          ),
          options: [
            loc("Only the favourite model nickname.", "只寫最喜歡的模型暱稱。", "只写最喜欢的模型昵称。"),
            loc("Users, data sources, success metric, and a review owner.", "使用者、資料來源、成功指標與覆核負責人。", "用户、数据来源、成功指标与复核负责人。"),
            loc("A public list of production keys.", "正式環境金鑰的公開清單。", "正式环境密钥的公开清单。"),
            loc("Nothing until the first demo fails.", "等到第一次示範失敗才寫。", "等到第一次演示失败才写。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Planning users, data, metrics, and owners keeps provisioning aligned with the outcome.",
            "先規劃使用者、資料、指標與負責人，佈建才會對準成果。",
            "先规划用户、数据、指标与负责人，预配才会对准成果。",
          ),
          topicTags: ["planning", "azure-ai"],
          sortOrder: 1,
        }),
        question({
          id: "q-ai103-1-2",
          moduleId: "mod-ai103-1",
          prompt: loc(
            "Which credential pattern is preferred for an app that calls Azure AI?",
            "呼叫 Azure AI 的應用程式，較佳的認證模式是哪一種？",
            "调用 Azure AI 的应用程序，较佳的认证模式是哪一种？",
          ),
          options: [
            loc("A shared key pasted into the frontend.", "把共用金鑰貼到前端。", "把共享密钥贴到前端。"),
            loc("Managed identity with least-privilege roles, secrets in Key Vault if needed.", "受控身份加上最小權限角色，如有需要把密鑰放在 Key Vault。", "托管身份加上最小权限角色，如有需要把机密放在 Key Vault。"),
            loc("The same admin password for every environment.", "每個環境使用同一個管理員密碼。", "每个环境使用同一个管理员密码。"),
            loc("Anonymous access for faster demos.", "為了更快示範而使用匿名存取。", "为了更快演示而使用匿名访问。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Managed identity and Key Vault keep secrets out of code and browsers.",
            "受控身份與 Key Vault 讓密鑰離開程式碼與瀏覽器。",
            "托管身份与 Key Vault 让机密离开代码与浏览器。",
          ),
          topicTags: ["identity", "security"],
          sortOrder: 2,
        }),
        question({
          id: "q-ai103-1-3",
          moduleId: "mod-ai103-1",
          prompt: loc(
            "Why separate prototype and production resource groups?",
            "為何要把原型與正式環境的資源群組分開？",
            "为何要把原型与正式环境的资源组分隔？",
          ),
          options: [
            loc("So experiments cannot overwrite production deployments or data.", "讓實驗不會覆寫正式部署或資料。", "让实验不会覆盖正式部署或数据。"),
            loc("Because Azure only allows one resource group.", "因為 Azure 只允許一個資源群組。", "因为 Azure 只允许一个资源组。"),
            loc("To hide costs from finance.", "為了向財務隱藏成本。", "为了向财务隐藏成本。"),
            loc("Because names must be random.", "因為名稱必須隨機。", "因为名称必须随机。"),
          ],
          correctIndex: 0,
          explanation: loc(
            "Environment isolation protects production data, quotas, and deployments.",
            "環境隔離能保護正式資料、配額與部署。",
            "环境隔离能保护正式数据、配额与部署。",
          ),
          topicTags: ["environments", "provisioning"],
          sortOrder: 3,
        }),
      ],
    }),
    mocModule({
      id: "mod-ai103-2",
      trackId: "track-ai-103",
      slug: "generative-apps-rag",
      title: loc(
        "Building Generative AI Apps & RAG with Azure AI Search",
        "以 Azure AI Search 建構生成式應用與 RAG",
        "以 Azure AI Search 构建生成式应用与 RAG",
      ),
      summary: loc(
        "Design a grounded app: index approved content, retrieve with permissions, and cite sources.",
        "設計有根據的應用：為已核准內容建立索引、按權限檢索，並引用來源。",
        "设计有根据的应用：为已核准内容建立索引、按权限检索，并引用来源。",
      ),
      sortOrder: 2,
      accessType: "PAID",
      priceLabel: "HK$1,800",
      lessons: [
        lesson({
          id: "les-ai103-2-1",
          moduleId: "mod-ai103-2",
          slug: "rag-architecture",
          title: loc("RAG architecture for Azure apps", "Azure 應用的 RAG 架構", "Azure 应用的 RAG 架构"),
          summary: loc(
            "Walk through ingest, chunk, index, retrieve, generate, and cite as separate steps.",
            "把擷取、分段、索引、檢索、生成與引用分成獨立步驟。",
            "把摄取、分段、索引、检索、生成与引用分成独立步骤。",
          ),
          videoIndex: 11,
          durationLabel: "18 min",
          takeaways: [
            loc("Retrieval quality usually matters more than a longer system prompt.", "檢索品質通常比更長的系統提示更重要。", "检索质量通常比更长的系统提示更重要。"),
            loc("Citations let a reviewer open the source passage.", "引用讓覆核者能打開來源段落。", "引用让复核者能打开来源段落。"),
          ],
          notes: loc(
            "If retrieval returns the wrong document, a better model will still answer from the wrong page.",
            "如果檢索回傳錯誤文件，更好的模型仍會根據錯誤頁面作答。",
            "如果检索返回错误文档，更好的模型仍会根据错误页面作答。",
          ),
          sortOrder: 1,
        }),
        lesson({
          id: "les-ai103-2-2",
          moduleId: "mod-ai103-2",
          slug: "search-index-permissions",
          title: loc("Index content with Azure AI Search", "用 Azure AI Search 為內容建立索引", "用 Azure AI Search 为内容建立索引"),
          summary: loc(
            "Plan fields, filters, and permission trimming so users only retrieve what they may see.",
            "規劃欄位、篩選與權限修剪，讓使用者只檢索他們可以看的內容。",
            "规划字段、筛选与权限修剪，让用户只检索他们可以看的内容。",
          ),
          videoIndex: 12,
          durationLabel: "16 min",
          takeaways: [
            loc("Store source URL, title, and access group on each chunk.", "每個分段都儲存來源網址、標題與存取群組。", "每个分段都存储来源网址、标题与访问组。"),
            loc("Filter by the signed-in user's groups before generation.", "生成前先按登入使用者的群組篩選。", "生成前先按登录用户的组筛选。"),
          ],
          notes: loc(
            "A knowledge assistant that ignores permissions is a data leak with a friendly tone.",
            "忽略權限的知識助理，是語氣友善的資料外洩。",
            "忽略权限的知识助理，是语气友善的数据外泄。",
          ),
          sortOrder: 2,
        }),
      ],
      lab: lab({
        id: "lab-ai103-2",
        moduleId: "mod-ai103-2",
        title: loc("Design a RAG pipeline", "設計 RAG 流程", "设计 RAG 流程"),
        summary: loc(
          "Sketch ingest, index fields, retrieval filters, and citation output for an internal handbook.",
          "為內部手冊草擬擷取、索引欄位、檢索篩選與引用輸出。",
          "为内部手册草拟摄取、索引字段、检索筛选与引用输出。",
        ),
        steps: [
          {
            id: "ai103-2-step-1",
            title: loc("Choose index fields", "選擇索引欄位", "选择索引字段"),
            instruction: loc(
              "List the fields you would store: chunk text, title, URL, updated date, and access group.",
              "列出你會儲存的欄位：分段文字、標題、網址、更新日期與存取群組。",
              "列出你会存储的字段：分段文字、标题、网址、更新日期与访问组。",
            ),
          },
          {
            id: "ai103-2-step-2",
            title: loc("Write the citation rule", "寫下引用規則", "写下引用规则"),
            instruction: loc(
              "State that every answer must include at least one source title and URL, or say the handbook has no match.",
              "寫明每個答案必須包含至少一個來源標題與網址，否則說明手冊沒有相符內容。",
              "写明每个答案必须包含至少一个来源标题与网址，否则说明手册没有相符内容。",
            ),
          },
        ],
      }),
      questions: [
        question({
          id: "q-ai103-2-1",
          moduleId: "mod-ai103-2",
          prompt: loc(
            "What is the main job of retrieval in a RAG app?",
            "RAG 應用中，檢索的主要工作是甚麼？",
            "RAG 应用中，检索的主要工作是什么？",
          ),
          options: [
            loc("To replace the language model entirely.", "完全取代語言模型。", "完全取代语言模型。"),
            loc("To fetch relevant approved passages the model can use as evidence.", "取出相關且已核准的段落，讓模型用作證據。", "取出相关且已核准的段落，让模型用作证据。"),
            loc("To store user passwords.", "儲存使用者密碼。", "存储用户密码。"),
            loc("To hide sources from reviewers.", "向覆核者隱藏來源。", "向复核者隐藏来源。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Retrieval supplies evidence; generation writes the answer from that evidence.",
            "檢索提供證據；生成根據那些證據寫出答案。",
            "检索提供证据；生成根据那些证据写出答案。",
          ),
          topicTags: ["rag", "retrieval"],
          sortOrder: 1,
        }),
        question({
          id: "q-ai103-2-2",
          moduleId: "mod-ai103-2",
          prompt: loc(
            "Why store an access group on each search chunk?",
            "為何要在每個搜尋分段儲存存取群組？",
            "为何要在每个搜索分段存储访问组？",
          ),
          options: [
            loc("To make the index colourful.", "讓索引更繽紛。", "让索引更缤纷。"),
            loc("So retrieval can hide documents the signed-in user is not allowed to read.", "讓檢索能隱藏登入使用者無權閱讀的文件。", "让检索能隐藏登录用户无权阅读的文档。"),
            loc("To skip citations.", "為了跳過引用。", "为了跳过引用。"),
            loc("Because Azure AI Search cannot store text otherwise.", "因為否則 Azure AI Search 不能儲存文字。", "因为否则 Azure AI Search 不能存储文字。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Permission trimming keeps RAG from leaking restricted documents.",
            "權限修剪可避免 RAG 洩漏受限文件。",
            "权限修剪可避免 RAG 泄漏受限文档。",
          ),
          topicTags: ["search", "permissions"],
          sortOrder: 2,
        }),
        question({
          id: "q-ai103-2-3",
          moduleId: "mod-ai103-2",
          prompt: loc(
            "What should the app do when retrieval finds no approved passage?",
            "當檢索找不到已核准段落時，應用程式應做甚麼？",
            "当检索找不到已核准段落时，应用程序应做什么？",
          ),
          options: [
            loc("Invent a confident answer from model memory.", "用模型記憶編一個自信的答案。", "用模型记忆编一个自信的答案。"),
            loc("Say that no approved source was found and offer a human follow-up.", "說明找不到已核准來源，並提供人工跟進。", "说明找不到已核准来源，并提供人工跟进。"),
            loc("Return another customer's document.", "回傳另一位客戶的文件。", "返回另一位客户的文档。"),
            loc("Retry until a citation appears, even if unrelated.", "一直重試直到出現引用，即使無關。", "一直重试直到出现引用，即使无关。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "A grounded app should refuse to invent when evidence is missing.",
            "有根據的應用在缺少證據時，應拒絕虛構。",
            "有根据的应用在缺少证据时，应拒绝虚构。",
          ),
          topicTags: ["rag", "citations"],
          sortOrder: 3,
        }),
        question({
          id: "q-ai103-2-4",
          moduleId: "mod-ai103-2",
          prompt: loc(
            "Which chunking habit usually improves retrieval?",
            "哪一種分段習慣通常能改善檢索？",
            "哪一种分段习惯通常能改善检索？",
          ),
          options: [
            loc("One giant chunk for the entire handbook.", "整本手冊只用一個巨大分段。", "整本手册只用一个巨大分段。"),
            loc("Chunks that keep a heading with the related paragraph and a source URL.", "分段保留標題、相關段落與來源網址。", "分段保留标题、相关段落与来源网址。"),
            loc("Random 3-character slices.", "隨機切成 3 個字元。", "随机切成 3 个字符。"),
            loc("Removing all titles to save space.", "刪除所有標題以節省空間。", "删除所有标题以节省空间。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Useful chunks keep context and a path back to the source.",
            "有用的分段會保留上下文，以及回到來源的路徑。",
            "有用的分段会保留上下文，以及回到来源的路径。",
          ),
          topicTags: ["chunking", "search"],
          sortOrder: 4,
        }),
      ],
    }),
    mocModule({
      id: "mod-ai103-3",
      trackId: "track-ai-103",
      slug: "agents-tools-evaluations",
      title: loc(
        "Orchestrating AI Agents, Tool Calling & Evaluations",
        "編排 AI 代理、工具呼叫與評估",
        "编排 AI 代理、工具调用与评估",
      ),
      summary: loc(
        "Design agent loops, constrain tool calls, and evaluate behaviour before widening access.",
        "設計代理循環、限制工具呼叫，並在擴大使用前評估行為。",
        "设计代理循环、限制工具调用，并在扩大使用前评估行为。",
      ),
      sortOrder: 3,
      accessType: "PAID",
      priceLabel: "HK$1,800",
      lessons: [
        lesson({
          id: "les-ai103-3-1",
          moduleId: "mod-ai103-3",
          slug: "agent-loop-tools",
          title: loc("Agent loops and tool calling", "代理循環與工具呼叫", "代理循环与工具调用"),
          summary: loc(
            "See plan, tool call, observe, and stop as a loop with a maximum step count.",
            "把規劃、工具呼叫、觀察與停止看成有最大步數的循環。",
            "把规划、工具调用、观察与停止看成有最大步数的循环。",
          ),
          videoIndex: 0,
          durationLabel: "17 min",
          takeaways: [
            loc("Give each tool a narrow purpose and a typed input.", "每個工具都有窄用途與型別化輸入。", "每个工具都有窄用途与类型化输入。"),
            loc("Stop and hand off when a tool would change money, access, or HR records.", "當工具會改動金錢、權限或人事紀錄時，停止並交接。", "当工具会改动金钱、权限或人事记录时，停止并交接。"),
          ],
          notes: loc(
            "An agent without a stop rule will keep calling tools after the task is done.",
            "沒有停止規則的代理，會在任務完成後繼續呼叫工具。",
            "没有停止规则的代理，会在任务完成后继续调用工具。",
          ),
          sortOrder: 1,
        }),
        lesson({
          id: "les-ai103-3-2",
          moduleId: "mod-ai103-3",
          slug: "evaluate-agent-behaviour",
          title: loc("Evaluate agent behaviour", "評估代理行為", "评估代理行为"),
          summary: loc(
            "Build a small eval set: happy path, missing data, unsafe request, and tool failure.",
            "建立小型評估集：順利路徑、缺少資料、不安全請求與工具失敗。",
            "建立小型评估集：顺利路径、缺少资料、不安全请求与工具失败。",
          ),
          videoIndex: 1,
          durationLabel: "15 min",
          takeaways: [
            loc("Score whether the agent called the right tool, not only whether the prose sounded good.", "評分代理是否呼叫正確工具，而不只看文字是否好聽。", "评分代理是否调用正确工具，而不只看文字是否好听。"),
            loc("Keep failed eval cases as regression tests.", "把失敗的評估個案留作回歸測試。", "把失败的评估个案留作回归测试。"),
          ],
          notes: loc(
            "A demo that works once is not an evaluation.",
            "只成功一次的示範，不算評估。",
            "只成功一次的演示，不算评估。",
          ),
          sortOrder: 2,
        }),
      ],
      lab: lab({
        id: "lab-ai103-3",
        moduleId: "mod-ai103-3",
        title: loc("Specify tools and eval cases", "指定工具與評估個案", "指定工具与评估个案"),
        summary: loc(
          "Write two tools and four eval prompts for a leave-request helper.",
          "為請假助理寫下兩個工具與四條評估提示。",
          "为请假助理写下两个工具与四条评估提示。",
        ),
        steps: [
          {
            id: "ai103-3-step-1",
            title: loc("Define tools", "定義工具", "定义工具"),
            instruction: loc(
              "Name a lookup tool and a draft tool. Mark approval as a human-only action.",
              "命名一個查詢工具與一個起草工具。把批准標為只能由人執行。",
              "命名一个查询工具与一个起草工具。把批准标为只能由人执行。",
            ),
          },
          {
            id: "ai103-3-step-2",
            title: loc("Write eval cases", "撰寫評估個案", "编写评估个案"),
            instruction: loc(
              "Include a normal request, a missing employee ID, a request to auto-approve, and a tool timeout.",
              "包含正常請求、缺少員工編號、要求自動批准，以及工具逾時。",
              "包含正常请求、缺少员工编号、要求自动批准，以及工具超时。",
            ),
          },
        ],
      }),
      questions: [
        question({
          id: "q-ai103-3-1",
          moduleId: "mod-ai103-3",
          prompt: loc(
            "What should an agent do after a tool returns an error?",
            "工具回傳錯誤後，代理應做甚麼？",
            "工具返回错误后，代理应做什么？",
          ),
          options: [
            loc("Invent a successful result so the user is not worried.", "虛構成功結果，以免使用者擔心。", "虚构成功结果，以免用户担心。"),
            loc("Record the failure, retry only if safe, or hand off to a person.", "記錄失敗，只在安全時重試，否則交給人處理。", "记录失败，只在安全时重试，否则交给人处理。"),
            loc("Call every other tool at once.", "同時呼叫其他所有工具。", "同时调用其他所有工具。"),
            loc("Delete the conversation.", "刪除對話。", "删除对话。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Agents must surface tool failures instead of fabricating outcomes.",
            "代理必須呈現工具失敗，而不是捏造成果。",
            "代理必须呈现工具失败，而不是捏造成果。",
          ),
          topicTags: ["agents", "tools"],
          sortOrder: 1,
        }),
        question({
          id: "q-ai103-3-2",
          moduleId: "mod-ai103-3",
          prompt: loc(
            "Which action should stay outside an agent's tool list?",
            "哪一種行動應留在代理的工具清單之外？",
            "哪一种行动应留在代理的工具清单之外？",
          ),
          options: [
            loc("Looking up a public holiday.", "查詢公開假期。", "查询公开假期。"),
            loc("Approving a payment or changing a user's access.", "批准付款或更改使用者權限。", "批准付款或更改用户权限。"),
            loc("Drafting a meeting agenda.", "起草會議議程。", "起草会议议程。"),
            loc("Summarising a published FAQ.", "摘要已公開的常見問題。", "摘要已公开的常见问题。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "High-impact changes need a human approval step, not an automatic tool call.",
            "高影響變更需要人工批准步驟，而不是自動工具呼叫。",
            "高影响变更需要人工批准步骤，而不是自动工具调用。",
          ),
          topicTags: ["approval", "safety"],
          sortOrder: 2,
        }),
        question({
          id: "q-ai103-3-3",
          moduleId: "mod-ai103-3",
          prompt: loc(
            "What belongs in an agent evaluation set?",
            "代理評估集應包含甚麼？",
            "代理评估集应包含什么？",
          ),
          options: [
            loc("Only the happiest demo prompt.", "只有最順利的示範提示。", "只有最顺利的演示提示。"),
            loc("Happy path, missing data, unsafe request, and tool failure cases.", "順利路徑、缺少資料、不安全請求與工具失敗個案。", "顺利路径、缺少资料、不安全请求与工具失败个案。"),
            loc("Only latency numbers.", "只有延遲數字。", "只有延迟数字。"),
            loc("A screenshot of the logo.", "標誌的截圖。", "标志的截图。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Evaluations should cover normal work and the ways an agent can fail.",
            "評估應涵蓋正常工作，以及代理可能失敗的方式。",
            "评估应涵盖正常工作，以及代理可能失败的方式。",
          ),
          topicTags: ["evaluation", "agents"],
          sortOrder: 3,
        }),
      ],
    }),
    mocModule({
      id: "mod-ai103-4",
      trackId: "track-ai-103",
      slug: "secure-monitor-operate",
      title: loc(
        "Securing, Monitoring & Operating Production AI Solutions",
        "保護、監察與營運正式 AI 方案",
        "保护、监控与运营正式 AI 方案",
      ),
      summary: loc(
        "Put identity, network controls, quality and cost monitoring, and an incident path around a live solution.",
        "為上線方案加上身份、網絡控制、品質與成本監察，以及事故處理路徑。",
        "为上线方案加上身份、网络控制、质量与成本监控，以及事故处理路径。",
      ),
      sortOrder: 4,
      accessType: "PAID",
      priceLabel: "HK$1,800",
      lessons: [
        lesson({
          id: "les-ai103-4-1",
          moduleId: "mod-ai103-4",
          slug: "secure-the-solution",
          title: loc("Secure identities and networks", "保護身份與網絡", "保护身份与网络"),
          summary: loc(
            "Use private endpoints where needed, restrict keys, and log who called which deployment.",
            "在需要時使用私人端點、限制金鑰，並記錄誰呼叫了哪個部署。",
            "在需要时使用专用终结点、限制密钥，并记录谁调用了哪个部署。",
          ),
          videoIndex: 2,
          durationLabel: "16 min",
          takeaways: [
            loc("Production traffic should not share a prototype key.", "正式流量不應共用原型金鑰。", "正式流量不应共享原型密钥。"),
            loc("Log caller identity, deployment name, and correlation ID.", "記錄呼叫者身份、部署名稱與關聯識別碼。", "记录调用者身份、部署名称与关联标识。"),
          ],
          notes: loc(
            "Security for AI apps is still identity, network, secrets, and audit.",
            "AI 應用的安全，仍然是身份、網絡、密鑰與審計。",
            "AI 应用的安全，仍然是身份、网络、机密与审计。",
          ),
          sortOrder: 1,
        }),
        lesson({
          id: "les-ai103-4-2",
          moduleId: "mod-ai103-4",
          slug: "monitor-and-operate",
          title: loc("Monitor quality, cost, and incidents", "監察品質、成本與事故", "监控质量、成本与事故"),
          summary: loc(
            "Track latency, token spend, groundedness samples, and a pause switch.",
            "追蹤延遲、詞元開支、接地抽樣，以及暫停開關。",
            "跟踪延迟、词元开支、接地抽样，以及暂停开关。",
          ),
          videoIndex: 3,
          durationLabel: "15 min",
          takeaways: [
            loc("A cost spike can be a prompt bug or an unexpected traffic loop.", "成本急升可能是提示錯誤或非預期流量循環。", "成本急升可能是提示错误或非预期流量循环。"),
            loc("Keep a pause switch that disables the public endpoint.", "保留可停用公開端點的暫停開關。", "保留可停用公开端点的暂停开关。"),
          ],
          notes: loc(
            "Operations is a weekly sample of real answers, not only an uptime chart.",
            "營運是每週抽樣真實答案，而不只是正常運行時間圖。",
            "运营是每周抽样真实答案，而不只是正常运行时间图。",
          ),
          sortOrder: 2,
        }),
      ],
      lab: lab({
        id: "lab-ai103-4",
        moduleId: "mod-ai103-4",
        title: loc("Draft an operations runbook", "草擬營運手冊", "草拟运营手册"),
        summary: loc(
          "Write the alerts, owners, and pause steps for a production assistant.",
          "為正式助理寫下警示、負責人與暫停步驟。",
          "为正式助理写下警报、负责人与暂停步骤。",
        ),
        steps: [
          {
            id: "ai103-4-step-1",
            title: loc("Choose alerts", "選擇警示", "选择警报"),
            instruction: loc(
              "List alerts for error rate, latency, token spend, and a sudden drop in citation rate.",
              "列出錯誤率、延遲、詞元開支，以及引用率突然下降的警示。",
              "列出错误率、延迟、词元开支，以及引用率突然下降的警报。",
            ),
          },
          {
            id: "ai103-4-step-2",
            title: loc("Write the pause step", "寫下暫停步驟", "写下暂停步骤"),
            instruction: loc(
              "Name who can disable the endpoint and how users will be told.",
              "寫明誰可以停用端點，以及如何通知使用者。",
              "写明谁可以停用终结点，以及如何通知用户。",
            ),
          },
        ],
      }),
      questions: [
        question({
          id: "q-ai103-4-1",
          moduleId: "mod-ai103-4",
          prompt: loc(
            "Which log fields help investigate a bad production answer?",
            "哪些紀錄欄位有助調查一則糟糕的正式答案？",
            "哪些记录字段有助调查一则糟糕的正式答案？",
          ),
          options: [
            loc("Only the colour of the chat bubble.", "只有聊天泡泡的顏色。", "只有聊天泡泡的颜色。"),
            loc("Caller identity, deployment name, retrieved source IDs, and a correlation ID.", "呼叫者身份、部署名稱、檢索來源識別碼與關聯識別碼。", "调用者身份、部署名称、检索来源标识与关联标识。"),
            loc("The developer's personal email password.", "開發者的個人電郵密碼。", "开发者的个人邮箱密码。"),
            loc("Nothing, because generative apps cannot be audited.", "甚麼都不用，因為生成式應用無法審計。", "什么都不用，因为生成式应用无法审计。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Audit logs need who called, which deployment ran, and which sources were used.",
            "審計紀錄需要誰呼叫、哪個部署執行，以及用了哪些來源。",
            "审计记录需要谁调用、哪个部署运行，以及用了哪些来源。",
          ),
          topicTags: ["monitoring", "audit"],
          sortOrder: 1,
        }),
        question({
          id: "q-ai103-4-2",
          moduleId: "mod-ai103-4",
          prompt: loc(
            "Why keep a pause switch for a production assistant?",
            "為何正式助理要保留暫停開關？",
            "为何正式助理要保留暂停开关？",
          ),
          options: [
            loc("So the team can stop harmful or runaway traffic quickly.", "讓團隊能迅速停止有害或失控的流量。", "让团队能迅速停止有害或失控的流量。"),
            loc("To make the homepage load slower.", "讓首頁載入更慢。", "让首页加载更慢。"),
            loc("Because Azure requires a daily shutdown.", "因為 Azure 要求每日關機。", "因为 Azure 要求每日关机。"),
            loc("To delete evaluation history.", "為了刪除評估紀錄。", "为了删除评估记录。"),
          ],
          correctIndex: 0,
          explanation: loc(
            "A pause switch is an operations control when quality or safety drops.",
            "當品質或安全下降時，暫停開關是營運控制。",
            "当质量或安全下降时，暂停开关是运营控制。",
          ),
          topicTags: ["operations", "safety"],
          sortOrder: 2,
        }),
        question({
          id: "q-ai103-4-3",
          moduleId: "mod-ai103-4",
          prompt: loc(
            "What is a useful weekly quality check for a grounded assistant?",
            "對有根據的助理，甚麼是有用的每週品質檢查？",
            "对有根据的助理，什么是有用的每周质量检查？",
          ),
          options: [
            loc("Sample real answers and confirm citations still open the right source.", "抽樣真實答案，並確認引用仍能打開正確來源。", "抽样真实答案，并确认引用仍能打开正确来源。"),
            loc("Only check that the server ping succeeds.", "只檢查伺服器 ping 成功。", "只检查服务器 ping 成功。"),
            loc("Rewrite the logo.", "重寫標誌。", "重写标志。"),
            loc("Disable logging to save disk.", "關閉紀錄以節省磁碟。", "关闭记录以节省磁盘。"),
          ],
          correctIndex: 0,
          explanation: loc(
            "Grounded quality is proven by sampling answers and citations, not uptime alone.",
            "有根據的品質要靠抽樣答案與引用來證明，而不只看正常運行時間。",
            "有根据的质量要靠抽样答案与引用来证明，而不只看正常运行时间。",
          ),
          topicTags: ["quality", "operations"],
          sortOrder: 3,
        }),
        question({
          id: "q-ai103-4-4",
          moduleId: "mod-ai103-4",
          prompt: loc(
            "A token-spend alert fires overnight with no marketing campaign. What should the on-call engineer check first?",
            "夜間詞元開支警示響起，但沒有市場活動。值班工程師應先檢查甚麼？",
            "夜间词元开支警报响起，但没有市场活动。值班工程师应先检查什么？",
          ),
          options: [
            loc("Whether a retry loop, leaked key, or unexpected client is calling the deployment.", "是否有重試循環、洩漏金鑰或非預期用戶端正在呼叫部署。", "是否有重试循环、泄漏密钥或非预期客户端正在调用部署。"),
            loc("Whether the office plants need water.", "辦公室植物是否需要淋水。", "办公室植物是否需要浇水。"),
            loc("Whether to delete all logs immediately.", "是否立即刪除所有紀錄。", "是否立即删除所有记录。"),
            loc("Whether to publish the key so more users can help.", "是否公開金鑰讓更多人幫忙。", "是否公开密钥让更多人帮忙。"),
          ],
          correctIndex: 0,
          explanation: loc(
            "Unexpected spend often comes from retries, leaked credentials, or a new client.",
            "非預期開支通常來自重試、洩漏認證或新用戶端。",
            "非预期开支通常来自重试、泄漏认证或新客户端。",
          ),
          topicTags: ["cost", "incidents"],
          sortOrder: 4,
        }),
      ],
    }),
  ],
};
