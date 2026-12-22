import {
  loc,
  type Lab,
  type Lesson,
  type LocalizedText,
  type Module,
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
      { time: "00:00", label: loc("Why this matters", "為何重要", "为何重要") },
      { time: "03:30", label: loc("A practical pattern", "實用模式", "实用模式") },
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
    sandboxUrl: null,
    sandboxLabel: null,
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
  accessType: "FREE" | "PAID";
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
    "A sample Microsoft Official Course path covering AI workloads, responsible AI, machine learning, vision, language, and generative AI on Azure.",
    "Microsoft 官方課程示例路徑，涵蓋 AI 工作負載、負責任 AI、機器學習、視覺、語言與 Azure 生成式 AI。",
    "Microsoft 官方课程示例路径，涵盖 AI 工作负载、负责任 AI、机器学习、视觉、语言与 Azure 生成式 AI。",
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
        "Recognise common AI workloads and the responsible AI practices that should sit beside every Azure project.",
        "辨識常見 AI 工作負載，以及每個 Azure 專案都應具備的負責任 AI 做法。",
        "辨识常见 AI 工作负载，以及每个 Azure 项目都应具备的负责任 AI 做法。",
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
            "Separate prediction, vision, language, and conversational workloads before choosing an Azure service.",
            "先分開預測、視覺、語言與對話工作負載，再選擇 Azure 服務。",
            "先分开预测、视觉、语言与对话工作负载，再选择 Azure 服务。",
          ),
          videoIndex: 0,
          durationLabel: "14 min",
          takeaways: [
            loc("Name the workload before naming the product.", "先說工作負載，再說產品名稱。", "先说工作负载，再说产品名称。"),
            loc("A chatbot is not the same as a forecasting model.", "聊天機械人與預測模型並不相同。", "聊天机器人与预测模型并不相同。"),
          ],
          notes: loc(
            "Start every design conversation with the user job: classify, generate, extract, or converse.",
            "每個設計討論都先從使用者要完成的工作開始：分類、生成、擷取或對話。",
            "每个设计讨论都先从用户要完成的工作开始：分类、生成、提取或对话。",
          ),
          sortOrder: 1,
        }),
        lesson({
          id: "les-ai901-1-2",
          moduleId: "mod-ai901-1",
          slug: "responsible-ai-basics",
          title: loc("Responsible AI in everyday projects", "日常專案中的負責任 AI", "日常项目中的负责任 AI"),
          summary: loc(
            "Use fairness, reliability, privacy, inclusiveness, transparency, and accountability as a review checklist.",
            "以公平、可靠、私隱、共融、透明與問責作為檢視清單。",
            "以公平、可靠、隐私、包容、透明与问责作为检视清单。",
          ),
          videoIndex: 1,
          durationLabel: "12 min",
          takeaways: [
            loc("Document who can be harmed if the model is wrong.", "記錄模型出錯時誰可能受影響。", "记录模型出错时谁可能受影响。"),
            loc("Keep a human review path for high-impact decisions.", "高影響決定保留人工覆核路徑。", "高影响决定保留人工复核路径。"),
          ],
          notes: loc(
            "Responsible AI is an operating habit: test with representative data, explain limits, and keep an owner.",
            "負責任 AI 是營運習慣：用有代表性的資料測試、說明限制，並指定負責人。",
            "负责任 AI 是运营习惯：用有代表性的资料测试、说明限制，并指定负责人。",
          ),
          sortOrder: 2,
        }),
        lesson({
          id: "les-ai901-1-3",
          moduleId: "mod-ai901-1",
          slug: "azure-ai-building-blocks",
          title: loc("Azure AI building blocks", "Azure AI 組成元件", "Azure AI 组成元件"),
          summary: loc(
            "See how Azure AI services, Foundry, and Copilot experiences fit together without mixing their jobs.",
            "了解 Azure AI 服務、Foundry 與 Copilot 體驗如何配合，而不混淆各自職責。",
            "了解 Azure AI 服务、Foundry 与 Copilot 体验如何配合，而不混淆各自职责。",
          ),
          videoIndex: 2,
          durationLabel: "10 min",
          takeaways: [
            loc("Use prebuilt services when the task is already well defined.", "任務已清楚定義時，優先使用預建服務。", "任务已清楚定义时，优先使用预建服务。"),
            loc("Custom models belong where the data and labels are unique.", "資料與標籤獨特時，才需要自訂模型。", "资料与标签独特时，才需要自定义模型。"),
          ],
          notes: loc(
            "Pick the smallest Azure building block that meets the requirement, then add orchestration only when needed.",
            "先選能滿足需求的最小 Azure 元件，有需要才加上協調層。",
            "先选能满足需求的最小 Azure 元件，有需要才加上协调层。",
          ),
          sortOrder: 3,
        }),
      ],
      lab: lab({
        id: "lab-ai901-1",
        moduleId: "mod-ai901-1",
        title: loc("Classify a sample workload", "分類一個示例工作負載", "分类一个示例工作负载"),
        summary: loc(
          "Take a short business request and label the AI workload, risk, and Azure starting point.",
          "把一段簡短業務需求，標上 AI 工作負載、風險與 Azure 起點。",
          "把一段简短业务需求，标上 AI 工作负载、风险与 Azure 起点。",
        ),
        steps: [
          {
            id: "ai901-1-step-1",
            title: loc("Name the workload", "說出工作負載", "说出工作负载"),
            instruction: loc(
              "A support team wants answers from policy PDFs. Write whether this is language, vision, prediction, or generative conversation.",
              "支援團隊想從政策 PDF 取得答案。寫下這是語言、視覺、預測，還是生成式對話。",
              "支持团队想从政策 PDF 取得答案。写下这是语言、视觉、预测，还是生成式对话。",
            ),
          },
          {
            id: "ai901-1-step-2",
            title: loc("Add a responsible AI check", "加入負責任 AI 檢查", "加入负责任 AI 检查"),
            instruction: loc(
              "List one privacy risk and one human review step before the assistant is shown to staff.",
              "在助理給員工使用前，列出一項私隱風險與一個人工覆核步驟。",
              "在助理给员工使用前，列出一项隐私风险与一个人工复核步骤。",
            ),
          },
        ],
      }),
      questions: [
        question({
          id: "q-ai901-1-1",
          moduleId: "mod-ai901-1",
          prompt: loc(
            "A retailer wants to estimate next week's demand for each store. Which workload is this?",
            "零售商想估算每間店下週需求。這屬於哪一種工作負載？",
            "零售商想估算每家店下周需求。这属于哪一种工作负载？",
          ),
          options: [
            loc("Computer vision", "電腦視覺", "计算机视觉"),
            loc("Anomaly detection only", "只做異常偵測", "只做异常检测"),
            loc("Prediction / forecasting", "預測／需求預估", "预测／需求预估"),
            loc("Speech synthesis", "語音合成", "语音合成"),
          ],
          correctIndex: 2,
          explanation: loc(
            "Estimating future numeric demand is a prediction workload, not a vision or speech task.",
            "估算未來數值需求屬於預測工作負載，不是視覺或語音任務。",
            "估算未来数值需求属于预测工作负载，不是视觉或语音任务。",
          ),
          topicTags: ["workloads", "prediction"],
          sortOrder: 1,
        }),
        question({
          id: "q-ai901-1-2",
          moduleId: "mod-ai901-1",
          prompt: loc(
            "Which practice best supports responsible AI for a hiring assistant?",
            "哪一項做法最能支援招聘助理的負責任 AI？",
            "哪一项做法最能支持招聘助理的负责任 AI？",
          ),
          options: [
            loc("Hide the model score from recruiters.", "向招聘人員隱藏模型分數。", "向招聘人员隐藏模型分数。"),
            loc("Test outcomes across candidate groups and keep a human decision.", "按應徵者群體測試結果，並保留人工決定。", "按应聘者群体测试结果，并保留人工决定。"),
            loc("Train only on last year's successful hires and skip review.", "只用去年成功聘用資料訓練並跳過覆核。", "只用去年成功聘用资料训练并跳过复核。"),
            loc("Let the model send offers automatically.", "讓模型自動發出聘用通知。", "让模型自动发出聘用通知。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Fairness testing plus a human decision is the safer pattern for high-impact hiring support.",
            "公平性測試加上人工決定，是高影響招聘支援較安全的模式。",
            "公平性测试加上人工决定，是高影响招聘支持较安全的模式。",
          ),
          topicTags: ["responsible-ai", "fairness"],
          sortOrder: 2,
        }),
        question({
          id: "q-ai901-1-3",
          moduleId: "mod-ai901-1",
          prompt: loc(
            "When is a prebuilt Azure AI service usually the better first choice?",
            "何時通常應先選預建 Azure AI 服務？",
            "何时通常应先选预建 Azure AI 服务？",
          ),
          options: [
            loc("When the task matches a common capability such as OCR or translation.", "當任務符合 OCR 或翻譯等常見能力。", "当任务符合 OCR 或翻译等常见能力。"),
            loc("When the team wants to avoid all evaluation.", "當團隊想避開所有評估。", "当团队想避开所有评估。"),
            loc("When no internet connection is available.", "當沒有網絡連線。", "当没有网络连接。"),
            loc("When the data cannot leave a spreadsheet.", "當資料不能離開試算表。", "当资料不能离开电子表格。"),
          ],
          correctIndex: 0,
          explanation: loc(
            "Prebuilt services are a strong start when the job already matches a common Azure AI capability.",
            "當工作已符合常見 Azure AI 能力時，預建服務是很好的起點。",
            "当工作已符合常见 Azure AI 能力时，预建服务是很好的起点。",
          ),
          topicTags: ["azure-ai", "services"],
          sortOrder: 3,
        }),
      ],
    }),
    mocModule({
      id: "mod-ai901-2",
      trackId: "track-ai-901",
      slug: "machine-learning-foundry-foundations",
      title: loc(
        "Machine Learning & Azure AI Foundry Foundations",
        "機器學習與 Azure AI Foundry 基礎",
        "机器学习与 Azure AI Foundry 基础",
      ),
      summary: loc(
        "Learn the machine learning lifecycle and how Azure AI Foundry organises models, data, and evaluation.",
        "學習機器學習生命週期，以及 Azure AI Foundry 如何組織模型、資料與評估。",
        "学习机器学习生命周期，以及 Azure AI Foundry 如何组织模型、资料与评估。",
      ),
      sortOrder: 2,
      accessType: "PAID",
      priceLabel: "HK$800",
      lessons: [
        lesson({
          id: "les-ai901-2-1",
          moduleId: "mod-ai901-2",
          slug: "ml-lifecycle",
          title: loc("The machine learning lifecycle", "機器學習生命週期", "机器学习生命周期"),
          summary: loc(
            "Walk through problem framing, data, training, evaluation, and deployment as one loop.",
            "把問題定義、資料、訓練、評估與部署看成同一個循環。",
            "把问题定义、资料、训练、评估与部署看成同一个循环。",
          ),
          videoIndex: 3,
          durationLabel: "15 min",
          takeaways: [
            loc("A model is only as useful as the question and labels behind it.", "模型的價值取決於背後的問題與標籤。", "模型的价值取决于背后的问题与标签。"),
            loc("Hold out evaluation data before training starts.", "訓練開始前先留出評估資料。", "训练开始前先留出评估资料。"),
          ],
          notes: loc(
            "Do not jump to a model name. Write the decision the model should improve, then choose metrics.",
            "不要先跳到模型名稱。先寫下模型應改善的決定，再選擇指標。",
            "不要先跳到模型名称。先写下模型应改善的决定，再选择指标。",
          ),
          sortOrder: 1,
        }),
        lesson({
          id: "les-ai901-2-2",
          moduleId: "mod-ai901-2",
          slug: "foundry-workspace",
          title: loc("Work inside Azure AI Foundry", "在 Azure AI Foundry 內工作", "在 Azure AI Foundry 内工作"),
          summary: loc(
            "Use a Foundry project to keep models, prompt experiments, and evaluations in one place.",
            "用 Foundry 專案把模型、提示實驗與評估放在同一處。",
            "用 Foundry 项目把模型、提示实验与评估放在同一处。",
          ),
          videoIndex: 4,
          durationLabel: "13 min",
          takeaways: [
            loc("A project is the collaboration boundary for a solution.", "專案是方案的協作邊界。", "项目是方案的协作边界。"),
            loc("Compare model outputs with the same test set.", "用同一組測試集比較模型輸出。", "用同一组测试集比较模型输出。"),
          ],
          notes: loc(
            "Foundry is useful when you need to try models, keep traces, and evaluate before an app goes live.",
            "當你需要試模型、保留紀錄並在上線前評估時，Foundry 很有用。",
            "当你需要试模型、保留记录并在上线前评估时，Foundry 很有用。",
          ),
          sortOrder: 2,
        }),
      ],
      lab: lab({
        id: "lab-ai901-2",
        moduleId: "mod-ai901-2",
        title: loc("Draft a Foundry experiment card", "草擬 Foundry 實驗卡", "草拟 Foundry 实验卡"),
        summary: loc(
          "Write the question, data, metric, and stop rule for a first machine learning experiment.",
          "為第一個機器學習實驗寫下問題、資料、指標與停止規則。",
          "为第一个机器学习实验写下问题、资料、指标与停止规则。",
        ),
        steps: [
          {
            id: "ai901-2-step-1",
            title: loc("Frame the decision", "定義決定", "定义决定"),
            instruction: loc(
              "Write one sentence: which business decision should the model improve?",
              "寫一句：模型應改善哪一個業務決定？",
              "写一句：模型应改善哪一个业务决定？",
            ),
          },
          {
            id: "ai901-2-step-2",
            title: loc("Choose a metric and stop rule", "選擇指標與停止規則", "选择指标与停止规则"),
            instruction: loc(
              "Pick one metric and the minimum score required before anyone deploys the model.",
              "選一個指標，以及任何人部署模型前必須達到的最低分數。",
              "选一个指标，以及任何人部署模型前必须达到的最低分数。",
            ),
          },
        ],
      }),
      questions: [
        question({
          id: "q-ai901-2-1",
          moduleId: "mod-ai901-2",
          prompt: loc(
            "Why should evaluation data stay separate from training data?",
            "為何評估資料應與訓練資料分開？",
            "为何评估资料应与训练资料分开？",
          ),
          options: [
            loc("To make the training job run faster.", "讓訓練工作跑得更快。", "让训练工作跑得更快。"),
            loc("To estimate how the model behaves on unseen examples.", "用來估計模型在未見過例子上的表現。", "用来估计模型在未见过例子上的表现。"),
            loc("Because Azure cannot store both in one account.", "因為 Azure 不能把兩者存在同一帳戶。", "因为 Azure 不能把两者存在同一账户。"),
            loc("To avoid writing labels.", "為了不用寫標籤。", "为了不用写标签。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "A held-out set shows whether the model generalises beyond the examples it already saw.",
            "留出集能顯示模型是否能推廣到未見過的例子。",
            "留出集能显示模型是否能推广到未见过的例子。",
          ),
          topicTags: ["machine-learning", "evaluation"],
          sortOrder: 1,
        }),
        question({
          id: "q-ai901-2-2",
          moduleId: "mod-ai901-2",
          prompt: loc(
            "What is a practical reason to keep model experiments in an Azure AI Foundry project?",
            "把模型實驗放在 Azure AI Foundry 專案的實際原因是甚麼？",
            "把模型实验放在 Azure AI Foundry 项目的实际原因是什么？",
          ),
          options: [
            loc("It replaces the need for any test data.", "它可取代任何測試資料。", "它可取代任何测试资料。"),
            loc("It keeps models, prompts, and evaluation traces together for the team.", "它把模型、提示與評估紀錄集中給團隊使用。", "它把模型、提示与评估记录集中给团队使用。"),
            loc("It automatically publishes a public chatbot.", "它會自動發佈公開聊天機械人。", "它会自动发布公开聊天机器人。"),
            loc("It removes the need for access control.", "它可免除存取控制。", "它可免除访问控制。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "A Foundry project is a shared workspace for trying models and keeping evaluation evidence.",
            "Foundry 專案是共用工作區，用來試模型並保留評估證據。",
            "Foundry 项目是共用工作区，用来试模型并保留评估证据。",
          ),
          topicTags: ["foundry", "projects"],
          sortOrder: 2,
        }),
        question({
          id: "q-ai901-2-3",
          moduleId: "mod-ai901-2",
          prompt: loc(
            "A classification model scores well on training data but poorly on new tickets. What is the most likely issue?",
            "分類模型在訓練資料表現很好，但在新工單表現差。最可能的問題是甚麼？",
            "分类模型在训练资料表现很好，但在新工单表现差。最可能的问题是什么？",
          ),
          options: [
            loc("The model is overfitting.", "模型過度擬合。", "模型过度拟合。"),
            loc("The learning rate is a colour.", "學習率是一種顏色。", "学习率是一种颜色。"),
            loc("The labels were written in English.", "標籤是用英文寫的。", "标签是用英文写的。"),
            loc("The project name is too short.", "專案名稱太短。", "项目名称太短。"),
          ],
          correctIndex: 0,
          explanation: loc(
            "Strong training scores with weak new-data scores usually mean the model memorised the training set.",
            "訓練分數高但新資料分數低，通常代表模型記住了訓練集。",
            "训练分数高但新资料分数低，通常代表模型记住了训练集。",
          ),
          topicTags: ["overfitting", "evaluation"],
          sortOrder: 3,
        }),
        question({
          id: "q-ai901-2-4",
          moduleId: "mod-ai901-2",
          prompt: loc(
            "Which item belongs in a first experiment card?",
            "哪一項應寫進第一張實驗卡？",
            "哪一项应写进第一张实验卡？",
          ),
          options: [
            loc("The office Wi-Fi password.", "辦公室 Wi-Fi 密碼。", "办公室 Wi-Fi 密码。"),
            loc("The decision, metric, and minimum score before deployment.", "決定、指標，以及部署前的最低分數。", "决定、指标，以及部署前的最低分数。"),
            loc("A promise that the model will never be wrong.", "保證模型永不犯錯。", "保证模型永不犯错。"),
            loc("A list of every Azure region.", "所有 Azure 區域清單。", "所有 Azure 区域清单。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "An experiment card should lock the decision, metric, and stop rule before training starts.",
            "實驗卡應在訓練開始前鎖定決定、指標與停止規則。",
            "实验卡应在训练开始前锁定决定、指标与停止规则。",
          ),
          topicTags: ["experiment", "metrics"],
          sortOrder: 4,
        }),
      ],
    }),
    mocModule({
      id: "mod-ai901-3",
      trackId: "track-ai-901",
      slug: "computer-vision-nlp",
      title: loc(
        "Computer Vision & Natural Language Processing",
        "電腦視覺與自然語言處理",
        "计算机视觉与自然语言处理",
      ),
      summary: loc(
        "Recognise vision and language workloads, and know when to extract, classify, or generate from images and text.",
        "辨識視覺與語言工作負載，並知道何時該從影像與文字擷取、分類或生成。",
        "辨识视觉与语言工作负载，并知道何时该从影像与文字提取、分类或生成。",
      ),
      sortOrder: 3,
      accessType: "PAID",
      priceLabel: "HK$800",
      lessons: [
        lesson({
          id: "les-ai901-3-1",
          moduleId: "mod-ai901-3",
          slug: "vision-workloads",
          title: loc("See the vision workload clearly", "看清視覺工作負載", "看清视觉工作负载"),
          summary: loc(
            "Distinguish classification, detection, OCR, and captioning before choosing a vision service.",
            "選擇視覺服務前，先分清分類、偵測、OCR 與描述。",
            "选择视觉服务前，先分清分类、检测、OCR 与描述。",
          ),
          videoIndex: 5,
          durationLabel: "14 min",
          takeaways: [
            loc("OCR reads text; detection finds objects.", "OCR 讀文字；偵測找出物件。", "OCR 读文字；检测找出物件。"),
            loc("Poor lighting and cropped images change results.", "光線不足與裁切影像會改變結果。", "光线不足与裁切影像会改变结果。"),
          ],
          notes: loc(
            "Collect a few real images from the target camera before promising accuracy.",
            "在承諾準確度前，先收集目標鏡頭的真實影像。",
            "在承诺准确度前，先收集目标镜头的真实影像。",
          ),
          sortOrder: 1,
        }),
        lesson({
          id: "les-ai901-3-2",
          moduleId: "mod-ai901-3",
          slug: "language-workloads",
          title: loc("Language tasks that show up at work", "工作中常見的語言任務", "工作中常见的语言任务"),
          summary: loc(
            "Use sentiment, key phrases, entities, translation, and question answering for the right job.",
            "按正確工作使用情感、關鍵片語、實體、翻譯與問答。",
            "按正确工作使用情感、关键短语、实体、翻译与问答。",
          ),
          videoIndex: 6,
          durationLabel: "13 min",
          takeaways: [
            loc("Entity extraction is not the same as summarising a document.", "實體擷取與文件摘要並不相同。", "实体提取与文档摘要并不相同。"),
            loc("Always check language coverage for Traditional and Simplified Chinese.", "務必檢查繁體與簡體中文的語言覆蓋。", "务必检查繁体与简体中文的语言覆盖。"),
          ],
          notes: loc(
            "Write a sample sentence in the target language and inspect the extracted fields before building a workflow.",
            "先用目標語言寫一句樣本，檢查擷取欄位，然後才建立流程。",
            "先用目标语言写一句样本，检查提取字段，然后才建立流程。",
          ),
          sortOrder: 2,
        }),
      ],
      lab: lab({
        id: "lab-ai901-3",
        moduleId: "mod-ai901-3",
        title: loc("Choose vision or language", "選擇視覺或語言", "选择视觉或语言"),
        summary: loc(
          "Match two workplace requests to the correct Azure AI capability and a review check.",
          "把兩個職場需求配對到正確的 Azure AI 能力與覆核檢查。",
          "把两个职场需求配对到正确的 Azure AI 能力与复核检查。",
        ),
        steps: [
          {
            id: "ai901-3-step-1",
            title: loc("Match the capability", "配對能力", "配对能力"),
            instruction: loc(
              "Invoice photos need totals extracted. Write whether this is OCR, object detection, or translation.",
              "發票相片需要擷取總額。寫下這是 OCR、物件偵測，還是翻譯。",
              "发票照片需要提取总额。写下这是 OCR、对象检测，还是翻译。",
            ),
          },
          {
            id: "ai901-3-step-2",
            title: loc("Add a language check", "加入語言檢查", "加入语言检查"),
            instruction: loc(
              "Customer emails arrive in Traditional Chinese. Note one field you would extract and one human review rule.",
              "客戶電郵以繁體中文送達。記下一個要擷取的欄位與一條人工覆核規則。",
              "客户邮件以繁体中文送达。记下一个要提取的字段与一条人工复核规则。",
            ),
          },
        ],
      }),
      questions: [
        question({
          id: "q-ai901-3-1",
          moduleId: "mod-ai901-3",
          prompt: loc(
            "A warehouse camera must find damaged boxes on a conveyor. Which vision task is this?",
            "倉庫鏡頭要找出輸送帶上的破損箱子。這是哪一種視覺任務？",
            "仓库镜头要找出输送带上的破损箱子。这是哪一种视觉任务？",
          ),
          options: [
            loc("Speech recognition", "語音辨識", "语音识别"),
            loc("Object detection", "物件偵測", "对象检测"),
            loc("Language translation", "語言翻譯", "语言翻译"),
            loc("Demand forecasting", "需求預測", "需求预测"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Finding and locating damaged boxes in an image is object detection.",
            "在影像中找出並定位破損箱子，屬於物件偵測。",
            "在影像中找出并定位破损箱子，属于对象检测。",
          ),
          topicTags: ["vision", "detection"],
          sortOrder: 1,
        }),
        question({
          id: "q-ai901-3-2",
          moduleId: "mod-ai901-3",
          prompt: loc(
            "Which language capability extracts company names and dates from a contract?",
            "哪一種語言能力可從合約擷取公司名稱與日期？",
            "哪一种语言能力可从合同提取公司名称与日期？",
          ),
          options: [
            loc("Named entity recognition", "命名實體辨識", "命名实体识别"),
            loc("Image classification", "影像分類", "影像分类"),
            loc("Anomaly detection", "異常偵測", "异常检测"),
            loc("Video indexing only", "只做影片索引", "只做视频索引"),
          ],
          correctIndex: 0,
          explanation: loc(
            "Named entity recognition pulls structured items such as organisations and dates from text.",
            "命名實體辨識可從文字抽出機構與日期等結構化項目。",
            "命名实体识别可从文字抽出机构与日期等结构化项目。",
          ),
          topicTags: ["nlp", "entities"],
          sortOrder: 2,
        }),
        question({
          id: "q-ai901-3-3",
          moduleId: "mod-ai901-3",
          prompt: loc(
            "Why test OCR with photos from the actual office scanner?",
            "為何要用實際辦公室掃描器的相片測試 OCR？",
            "为何要用实际办公室扫描仪的照片测试 OCR？",
          ),
          options: [
            loc("Because Azure only accepts one image format.", "因為 Azure 只接受一種影像格式。", "因为 Azure 只接受一种影像格式。"),
            loc("Because lighting, skew, and stamps in real scans change accuracy.", "因為真實掃描的光線、傾斜與印章會改變準確度。", "因为真实扫描的光线、倾斜与印章会改变准确度。"),
            loc("Because OCR cannot read English.", "因為 OCR 不能讀英文。", "因为 OCR 不能读英文。"),
            loc("Because scanners replace the need for review.", "因為掃描器可取代覆核。", "因为扫描仪可取代复核。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Real capture conditions often differ from clean sample images, so test with the actual source.",
            "真實拍攝條件常與乾淨樣本不同，因此要用實際來源測試。",
            "真实拍摄条件常与干净样本不同，因此要用实际来源测试。",
          ),
          topicTags: ["ocr", "evaluation"],
          sortOrder: 3,
        }),
      ],
    }),
    mocModule({
      id: "mod-ai901-4",
      trackId: "track-ai-901",
      slug: "generative-ai-copilot-fundamentals",
      title: loc(
        "Generative AI & Copilot Fundamentals",
        "生成式 AI 與 Copilot 基礎",
        "生成式 AI 与 Copilot 基础",
      ),
      summary: loc(
        "Understand generative models, grounding, and how Copilot-style assistants should be briefed and reviewed.",
        "理解生成式模型、依據資料，以及 Copilot 類助理應如何被交代與覆核。",
        "理解生成式模型、依据资料，以及 Copilot 类助理应如何被交代与复核。",
      ),
      sortOrder: 4,
      accessType: "PAID",
      priceLabel: "HK$800",
      lessons: [
        lesson({
          id: "les-ai901-4-1",
          moduleId: "mod-ai901-4",
          slug: "how-generative-models-work",
          title: loc("How generative models produce answers", "生成式模型如何產出答案", "生成式模型如何产出答案"),
          summary: loc(
            "See why prompts, context, and grounding change the quality of generated text.",
            "了解提示、上下文與依據資料如何改變生成文字的質素。",
            "了解提示、上下文与依据资料如何改变生成文字的质量。",
          ),
          videoIndex: 7,
          durationLabel: "16 min",
          takeaways: [
            loc("A fluent answer can still be ungrounded.", "流暢的答案仍可能沒有依據。", "流畅的答案仍可能没有依据。"),
            loc("Give the model the source of truth, not a paraphrase.", "給模型原始依據，不要只給轉述。", "给模型原始依据，不要只给转述。"),
          ],
          notes: loc(
            "Treat generated text as a draft. Ask for citations or source snippets when facts matter.",
            "把生成文字當草稿。事實重要時，要求引用或來源摘錄。",
            "把生成文字当草稿。事实重要时，要求引用或来源摘录。",
          ),
          sortOrder: 1,
        }),
        lesson({
          id: "les-ai901-4-2",
          moduleId: "mod-ai901-4",
          slug: "copilot-at-work",
          title: loc("Use Copilot with a review loop", "用覆核循環使用 Copilot", "用复核循环使用 Copilot"),
          summary: loc(
            "Brief Copilot with role, audience, and constraints, then inspect the draft before it leaves the team.",
            "用角色、對象與限制交代 Copilot，草稿離開團隊前先檢查。",
            "用角色、对象与限制交代 Copilot，草稿离开团队前先检查。",
          ),
          videoIndex: 0,
          durationLabel: "12 min",
          takeaways: [
            loc("State the audience and the decision the draft supports.", "寫明對象，以及草稿要支援的決定。", "写明对象，以及草稿要支持的决定。"),
            loc("Keep confidential data in approved tools only.", "機密資料只放在已核准工具。", "机密资料只放在已核准工具。"),
          ],
          notes: loc(
            "A good Copilot habit is brief, draft, check, then send. Skipping the check is the usual failure.",
            "良好的 Copilot 習慣是交代、起草、檢查、再發送。跳過檢查是常見失敗。",
            "良好的 Copilot 习惯是交代、起草、检查、再发送。跳过检查是常见失败。",
          ),
          sortOrder: 2,
        }),
      ],
      lab: lab({
        id: "lab-ai901-4",
        moduleId: "mod-ai901-4",
        title: loc("Write a grounded Copilot brief", "撰寫有依據的 Copilot 簡報", "撰写有依据的 Copilot 简报"),
        summary: loc(
          "Draft a prompt that includes audience, source material, and a review checklist.",
          "草擬包含對象、來源資料與覆核清單的提示。",
          "草拟包含对象、来源资料与复核清单的提示。",
        ),
        steps: [
          {
            id: "ai901-4-step-1",
            title: loc("Brief the assistant", "交代助理", "交代助理"),
            instruction: loc(
              "Write a prompt that asks for a 5-bullet summary of an internal policy for new staff.",
              "寫一個提示，要求為新員工把內部政策整理成 5 點摘要。",
              "写一个提示，要求为新员工把内部政策整理成 5 点摘要。",
            ),
          },
          {
            id: "ai901-4-step-2",
            title: loc("Add the review rule", "加入覆核規則", "加入复核规则"),
            instruction: loc(
              "List two checks a person must complete before the summary is shared.",
              "列出摘要分享前，人員必須完成的兩項檢查。",
              "列出摘要分享前，人员必须完成的两项检查。",
            ),
          },
        ],
      }),
      questions: [
        question({
          id: "q-ai901-4-1",
          moduleId: "mod-ai901-4",
          prompt: loc(
            "What is grounding in a generative AI app?",
            "生成式 AI 應用中的 grounding（依據資料）是甚麼？",
            "生成式 AI 应用中的 grounding（依据资料）是什么？",
          ),
          options: [
            loc("Making the model answer faster by skipping context.", "跳過上下文讓模型答得更快。", "跳过上下文让模型答得更快。"),
            loc("Supplying approved source material so answers can be checked against it.", "提供已核准來源，讓答案可對照檢查。", "提供已核准来源，让答案可对照检查。"),
            loc("Turning off all safety filters.", "關閉所有安全過濾。", "关闭所有安全过滤。"),
            loc("Saving the chat history in a public folder.", "把對話紀錄存在公開資料夾。", "把对话记录存在公开文件夹。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Grounding connects the model to approved sources so answers are less likely to invent facts.",
            "依據資料把模型連到已核准來源，降低編造事實的機會。",
            "依据资料把模型连到已核准来源，降低编造事实的机会。",
          ),
          topicTags: ["generative-ai", "grounding"],
          sortOrder: 1,
        }),
        question({
          id: "q-ai901-4-2",
          moduleId: "mod-ai901-4",
          prompt: loc(
            "A Copilot draft sounds confident but cites no source. What should you do first?",
            "Copilot 草稿語氣肯定但沒有來源。你應先做甚麼？",
            "Copilot 草稿语气肯定但没有来源。你应先做什么？",
          ),
          options: [
            loc("Send it because the tone is professional.", "因為語氣專業就直接發送。", "因为语气专业就直接发送。"),
            loc("Ask for the source and check the facts before sharing.", "要求來源，並在分享前核對事實。", "要求来源，并在分享前核对事实。"),
            loc("Increase the temperature to make it more creative.", "提高溫度讓它更有創意。", "提高温度让它更有创意。"),
            loc("Delete the original policy document.", "刪除原始政策文件。", "删除原始政策文件。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Confidence is not evidence. Check sources before a generated draft is used.",
            "肯定語氣不是證據。生成草稿被使用前，先核對來源。",
            "肯定语气不是证据。生成草稿被使用前，先核对来源。",
          ),
          topicTags: ["copilot", "review"],
          sortOrder: 2,
        }),
        question({
          id: "q-ai901-4-3",
          moduleId: "mod-ai901-4",
          prompt: loc(
            "Which prompt is more likely to produce a usable first draft?",
            "哪一個提示較可能產出可用的初稿？",
            "哪一个提示较可能产出可用的初稿？",
          ),
          options: [
            loc("Write something about AI.", "寫一些關於 AI 的東西。", "写一些关于 AI 的东西。"),
            loc("You are a trainer. Draft a 120-word briefing for new staff using only the attached policy.", "你是培訓師。只用附件政策，為新員工起草 120 字簡報。", "你是培训师。只用附件政策，为新员工起草 120 字简报。"),
            loc("Make it better.", "把它改好一點。", "把它改好一点。"),
            loc("Ignore the policy and invent examples.", "忽略政策並自行編例子。", "忽略政策并自行编例子。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Role, audience, length, and source material give the model a usable brief.",
            "角色、對象、長度與來源資料，能給模型可用的交代。",
            "角色、对象、长度与来源资料，能给模型可用的交代。",
          ),
          topicTags: ["prompts", "copilot"],
          sortOrder: 3,
        }),
        question({
          id: "q-ai901-4-4",
          moduleId: "mod-ai901-4",
          prompt: loc(
            "Where should confidential customer data go when staff use generative AI?",
            "員工使用生成式 AI 時，機密客戶資料應放在哪裡？",
            "员工使用生成式 AI 时，机密客户资料应放在哪里？",
          ),
          options: [
            loc("Any public chatbot, as long as the answer is useful.", "任何公開聊天機械人，只要答案有用。", "任何公开聊天机器人，只要答案有用。"),
            loc("Only approved tools with the right access controls.", "只放在具備正確存取控制的已核准工具。", "只放在具备正确访问控制的已核准工具。"),
            loc("A personal email draft.", "個人電郵草稿。", "个人邮件草稿。"),
            loc("A screenshot posted to a team chat.", "貼到團隊聊天的截圖。", "贴到团队聊天的截图。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Confidential data belongs in approved tools with access control and logging.",
            "機密資料應放在有存取控制與紀錄的已核准工具。",
            "机密资料应放在有访问控制与记录的已核准工具。",
          ),
          topicTags: ["privacy", "governance"],
          sortOrder: 4,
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
    "A sample Microsoft Official Course path for planning Azure AI services, building RAG apps, orchestrating agents, and operating production solutions.",
    "Microsoft 官方課程示例路徑，涵蓋規劃 Azure AI 服務、建構 RAG 應用、協調代理，以及營運正式方案。",
    "Microsoft 官方课程示例路径，涵盖规划 Azure AI 服务、构建 RAG 应用、协调代理，以及运营正式方案。",
  ),
  published: true,
  sortOrder: 3,
  modules: [
    mocModule({
      id: "mod-ai103-1",
      trackId: "track-ai-103",
      slug: "planning-provisioning-azure-ai",
      title: loc(
        "Planning & Provisioning Azure AI Services",
        "規劃與佈建 Azure AI 服務",
        "规划与预配 Azure AI 服务",
      ),
      summary: loc(
        "Choose the right Azure AI resources, identity model, and network posture before writing application code.",
        "在撰寫應用程式碼前，先選對 Azure AI 資源、身份模型與網絡設定。",
        "在编写应用程序代码前，先选对 Azure AI 资源、身份模型与网络设置。",
      ),
      sortOrder: 1,
      accessType: "FREE",
      priceLabel: null,
      lessons: [
        lesson({
          id: "les-ai103-1-1",
          moduleId: "mod-ai103-1",
          slug: "choose-azure-ai-resources",
          title: loc("Choose Azure AI resources on purpose", "有目的地選擇 Azure AI 資源", "有目的地选择 Azure AI 资源"),
          summary: loc(
            "Match hubs, projects, model deployments, and search resources to the solution you actually need.",
            "把中樞、專案、模型部署與搜尋資源，對應到真正需要的方案。",
            "把中枢、项目、模型部署与搜索资源，对应到真正需要的方案。",
          ),
          videoIndex: 1,
          durationLabel: "15 min",
          takeaways: [
            loc("Provision only the resources the first release needs.", "只佈建第一個版本需要的資源。", "只预配第一个版本需要的资源。"),
            loc("Name resources so environment and owner are obvious.", "資源命名要能看出環境與負責人。", "资源命名要能看出环境与负责人。"),
          ],
          notes: loc(
            "A planning note should list region, SKU, identity, and the first success metric before anyone clicks Create.",
            "規劃筆記應在任何人按建立前，列出區域、SKU、身份與第一個成功指標。",
            "规划笔记应在任何人按创建前，列出区域、SKU、身份与第一个成功指标。",
          ),
          sortOrder: 1,
        }),
        lesson({
          id: "les-ai103-1-2",
          moduleId: "mod-ai103-1",
          slug: "identity-and-keys",
          title: loc("Prefer managed identity over copied keys", "優先使用受控身份，而不是複製金鑰", "优先使用托管身份，而不是复制密钥"),
          summary: loc(
            "Keep secrets out of source code and give apps the least privilege they need.",
            "不要把秘密放進程式碼，並只給應用程式所需的最小權限。",
            "不要把秘密放进程序代码，并只给应用程序所需的最小权限。",
          ),
          videoIndex: 2,
          durationLabel: "11 min",
          takeaways: [
            loc("Store keys in a vault, not in a notebook.", "金鑰放在金鑰庫，不要放在筆記本。", "密钥放在密钥库，不要放在笔记本。"),
            loc("Separate development and production identities.", "開發與正式環境使用分開的身份。", "开发与正式环境使用分开的身份。"),
          ],
          notes: loc(
            "If a key leaks, rotate it. Better still, design the app so it never needs a long-lived key.",
            "金鑰外洩就要輪替。更好的做法是讓應用程式根本不需要長期金鑰。",
            "密钥外泄就要轮换。更好的做法是让应用程序根本不需要长期密钥。",
          ),
          sortOrder: 2,
        }),
      ],
      lab: lab({
        id: "lab-ai103-1",
        moduleId: "mod-ai103-1",
        title: loc("Write a provisioning checklist", "撰寫佈建清單", "撰写预配清单"),
        summary: loc(
          "Plan the Azure AI resources, identity, and first smoke test for a small internal assistant.",
          "為小型內部助理規劃 Azure AI 資源、身份與第一次冒煙測試。",
          "为小型内部助理规划 Azure AI 资源、身份与第一次冒烟测试。",
        ),
        steps: [
          {
            id: "ai103-1-step-1",
            title: loc("List the resources", "列出資源", "列出资源"),
            instruction: loc(
              "Write the Azure AI project, model deployment, and search resource you would create first.",
              "寫下你會先建立的 Azure AI 專案、模型部署與搜尋資源。",
              "写下你会先创建的 Azure AI 项目、模型部署与搜索资源。",
            ),
          },
          {
            id: "ai103-1-step-2",
            title: loc("Choose identity", "選擇身份", "选择身份"),
            instruction: loc(
              "Note whether the app will use managed identity or a vault secret, and who can rotate it.",
              "記下應用程式會用受控身份還是金鑰庫秘密，以及誰可以輪替。",
              "记下应用程序会用托管身份还是密钥库秘密，以及谁可以轮换。",
            ),
          },
        ],
      }),
      questions: [
        question({
          id: "q-ai103-1-1",
          moduleId: "mod-ai103-1",
          prompt: loc(
            "What should a team decide before provisioning Azure AI resources?",
            "團隊在佈建 Azure AI 資源前應先決定甚麼？",
            "团队在预配 Azure AI 资源前应先决定什么？",
          ),
          options: [
            loc("The office playlist.", "辦公室播放清單。", "办公室播放列表。"),
            loc("Region, identity, environment, and the first success metric.", "區域、身份、環境與第一個成功指標。", "区域、身份、环境与第一个成功指标。"),
            loc("A public demo with production keys.", "用正式金鑰做公開示範。", "用正式密钥做公开示范。"),
            loc("The colour of the resource group icon.", "資源群組圖示顏色。", "资源组图标颜色。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Planning region, identity, environment, and success metrics prevents expensive rework later.",
            "先規劃區域、身份、環境與成功指標，可避免之後昂貴的重做。",
            "先规划区域、身份、环境与成功指标，可避免之后昂贵的重做。",
          ),
          topicTags: ["planning", "provisioning"],
          sortOrder: 1,
        }),
        question({
          id: "q-ai103-1-2",
          moduleId: "mod-ai103-1",
          prompt: loc(
            "Why is managed identity usually safer than a key copied into app settings by hand?",
            "為何受控身份通常比人手把金鑰複製到應用設定更安全？",
            "为何托管身份通常比人手把密钥复制到应用设置更安全？",
          ),
          options: [
            loc("It removes the need to store and rotate a long-lived secret in the app.", "它可避免在應用程式儲存與輪替長期秘密。", "它可避免在应用程序存储与轮换长期秘密。"),
            loc("It makes the model more creative.", "它讓模型更有創意。", "它让模型更有创意。"),
            loc("It disables logging.", "它會關閉紀錄。", "它会关闭记录。"),
            loc("It publishes the endpoint anonymously.", "它會匿名公開端點。", "它会匿名公开端点。"),
          ],
          correctIndex: 0,
          explanation: loc(
            "Managed identity lets Azure issue tokens without embedding a long-lived key in the app.",
            "受控身份讓 Azure 發出權杖，而不必在應用程式嵌入長期金鑰。",
            "托管身份让 Azure 发出令牌，而不必在应用程序嵌入长期密钥。",
          ),
          topicTags: ["identity", "security"],
          sortOrder: 2,
        }),
        question({
          id: "q-ai103-1-3",
          moduleId: "mod-ai103-1",
          prompt: loc(
            "A proof of concept used production keys in a shared notebook. What should happen next?",
            "概念驗證在共用筆記本使用了正式金鑰。下一步應做甚麼？",
            "概念验证在共用笔记本使用了正式密钥。下一步应做什么？",
          ),
          options: [
            loc("Leave the keys in place so the demo keeps working.", "保留金鑰，讓示範繼續運作。", "保留密钥，让示范继续运作。"),
            loc("Rotate the keys, move secrets to a vault, and separate environments.", "輪替金鑰、把秘密移到金鑰庫，並分開環境。", "轮换密钥、把秘密移到密钥库，并分开环境。"),
            loc("Email the notebook to every contractor.", "把筆記本電郵給每位承包商。", "把笔记本邮件给每位承包商。"),
            loc("Turn off all monitoring.", "關閉所有監察。", "关闭所有监察。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Shared notebooks are a common leak path. Rotate secrets and isolate environments.",
            "共用筆記本是常見外洩途徑。應輪替秘密並隔離環境。",
            "共用笔记本是常见外泄途径。应轮换秘密并隔离环境。",
          ),
          topicTags: ["secrets", "environments"],
          sortOrder: 3,
        }),
      ],
    }),
    mocModule({
      id: "mod-ai103-2",
      trackId: "track-ai-103",
      slug: "generative-apps-rag-search",
      title: loc(
        "Building Generative AI Apps & RAG with Azure AI Search",
        "以 Azure AI Search 建構生成式 AI 應用與 RAG",
        "以 Azure AI Search 构建生成式 AI 应用与 RAG",
      ),
      summary: loc(
        "Ground generative answers in indexed documents, chunking, filters, and citations.",
        "用已索引文件、分段、篩選與引用，讓生成答案有依據。",
        "用已索引文档、分段、筛选与引用，让生成答案有依据。",
      ),
      sortOrder: 2,
      accessType: "PAID",
      priceLabel: "HK$1,800",
      lessons: [
        lesson({
          id: "les-ai103-2-1",
          moduleId: "mod-ai103-2",
          slug: "rag-pattern",
          title: loc("The RAG pattern in practice", "實務中的 RAG 模式", "实务中的 RAG 模式"),
          summary: loc(
            "Retrieve approved passages first, then ask the model to answer only from those passages.",
            "先檢索已核准段落，再要求模型只根據這些段落作答。",
            "先检索已核准段落，再要求模型只根据这些段落作答。",
          ),
          videoIndex: 3,
          durationLabel: "16 min",
          takeaways: [
            loc("Retrieval quality decides answer quality.", "檢索質素決定答案質素。", "检索质量决定答案质量。"),
            loc("Return citations so a person can open the source.", "回傳引用，讓人可以打開來源。", "返回引用，让人可以打开来源。"),
          ],
          notes: loc(
            "If retrieval returns the wrong document, a stronger model will still write a confident wrong answer.",
            "如果檢索回傳錯誤文件，更強的模型仍會寫出語氣肯定的錯誤答案。",
            "如果检索返回错误文档，更强的模型仍会写出语气肯定的错误答案。",
          ),
          sortOrder: 1,
        }),
        lesson({
          id: "les-ai103-2-2",
          moduleId: "mod-ai103-2",
          slug: "search-index-design",
          title: loc("Design an Azure AI Search index", "設計 Azure AI Search 索引", "设计 Azure AI Search 索引"),
          summary: loc(
            "Choose fields, chunk size, filters, and security trimming before the first user query.",
            "在第一個使用者查詢前，先選欄位、分段大小、篩選與安全性裁剪。",
            "在第一个用户查询前，先选字段、分段大小、筛选与安全性裁剪。",
          ),
          videoIndex: 4,
          durationLabel: "14 min",
          takeaways: [
            loc("Index metadata you will later filter on.", "把之後要篩選的中繼資料編入索引。", "把之后要筛选的元数据编入索引。"),
            loc("Respect document permissions at query time.", "查詢時遵守文件權限。", "查询时遵守文档权限。"),
          ],
          notes: loc(
            "A useful index stores the text, the source URL, the owner, and the access group.",
            "有用的索引會儲存文字、來源網址、擁有者與存取群組。",
            "有用的索引会存储文字、来源网址、拥有者与访问群组。",
          ),
          sortOrder: 2,
        }),
        lesson({
          id: "les-ai103-2-3",
          moduleId: "mod-ai103-2",
          slug: "evaluate-rag-answers",
          title: loc("Evaluate RAG answers with a small test set", "用小型測試集評估 RAG 答案", "用小型测试集评估 RAG 答案"),
          summary: loc(
            "Keep a handful of real questions and score retrieval, groundedness, and citation quality.",
            "保留少量真實問題，並為檢索、依據程度與引用質素評分。",
            "保留少量真实问题，并为检索、依据程度与引用质量评分。",
          ),
          videoIndex: 5,
          durationLabel: "12 min",
          takeaways: [
            loc("A demo question is not an evaluation set.", "示範問題不是評估集。", "示范问题不是评估集。"),
            loc("Score missing citations as a failure, not a style issue.", "缺少引用應視為失敗，而不是文風問題。", "缺少引用应视为失败，而不是文风问题。"),
          ],
          notes: loc(
            "Write ten questions staff actually ask, including one that should return 'I do not know'.",
            "寫十條員工真正會問的問題，包括一條應回答「我不知道」的問題。",
            "写十条员工真正会问的问题，包括一条应回答「我不知道」的问题。",
          ),
          sortOrder: 3,
        }),
      ],
      lab: lab({
        id: "lab-ai103-2",
        moduleId: "mod-ai103-2",
        title: loc("Sketch a RAG answer path", "勾勒 RAG 答案路徑", "勾勒 RAG 答案路径"),
        summary: loc(
          "Design retrieval, prompting, and citation for an internal policy assistant.",
          "為內部政策助理設計檢索、提示與引用。",
          "为内部政策助理设计检索、提示与引用。",
        ),
        steps: [
          {
            id: "ai103-2-step-1",
            title: loc("Define the index fields", "定義索引欄位", "定义索引字段"),
            instruction: loc(
              "List four fields the search index must store for a policy PDF collection.",
              "列出政策 PDF 集合的搜尋索引必須儲存的四個欄位。",
              "列出政策 PDF 集合的搜索索引必须存储的四个字段。",
            ),
          },
          {
            id: "ai103-2-step-2",
            title: loc("Write the answer rule", "寫下作答規則", "写下作答规则"),
            instruction: loc(
              "Write the instruction that tells the model to answer only from retrieved passages and to cite them.",
              "寫下指示，要求模型只根據檢索段落作答並附上引用。",
              "写下指示，要求模型只根据检索段落作答并附上引用。",
            ),
          },
        ],
      }),
      questions: [
        question({
          id: "q-ai103-2-1",
          moduleId: "mod-ai103-2",
          prompt: loc(
            "In a RAG app, what should happen before the model writes an answer?",
            "在 RAG 應用中，模型寫答案前應先發生甚麼？",
            "在 RAG 应用中，模型写答案前应先发生什么？",
          ),
          options: [
            loc("The app should retrieve relevant approved passages.", "應用程式應先檢索相關的已核准段落。", "应用程序应先检索相关的已核准段落。"),
            loc("The app should delete the search index.", "應用程式應刪除搜尋索引。", "应用程序应删除搜索索引。"),
            loc("The model should ignore all documents.", "模型應忽略所有文件。", "模型应忽略所有文档。"),
            loc("The user should paste the entire intranet.", "使用者應貼上整個內聯網。", "用户应贴上整个内联网。"),
          ],
          correctIndex: 0,
          explanation: loc(
            "RAG retrieves relevant source passages first, then generates an answer grounded in them.",
            "RAG 先檢索相關來源段落，再產生有依據的答案。",
            "RAG 先检索相关来源段落，再产生有依据的答案。",
          ),
          topicTags: ["rag", "retrieval"],
          sortOrder: 1,
        }),
        question({
          id: "q-ai103-2-2",
          moduleId: "mod-ai103-2",
          prompt: loc(
            "Why store an access group field in the search index?",
            "為何要在搜尋索引儲存存取群組欄位？",
            "为何要在搜索索引存储访问群组字段？",
          ),
          options: [
            loc("To make the index colourful.", "讓索引更繽紛。", "让索引更缤纷。"),
            loc("To trim results so users only retrieve documents they may read.", "用來裁剪結果，讓使用者只檢索他們可閱讀的文件。", "用来裁剪结果，让用户只检索他们可阅读的文档。"),
            loc("To disable citations.", "用來關閉引用。", "用来关闭引用。"),
            loc("To skip authentication.", "用來跳過驗證。", "用来跳过验证。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Security trimming keeps RAG from leaking documents the signed-in user cannot open.",
            "安全性裁剪可避免 RAG 洩漏登入使用者不能開啟的文件。",
            "安全性裁剪可避免 RAG 泄漏登录用户不能打开的文档。",
          ),
          topicTags: ["search", "permissions"],
          sortOrder: 2,
        }),
        question({
          id: "q-ai103-2-3",
          moduleId: "mod-ai103-2",
          prompt: loc(
            "A RAG answer is fluent but cites a document the user cannot open. What failed?",
            "RAG 答案流暢，但引用了使用者不能開啟的文件。哪裡失敗了？",
            "RAG 答案流畅，但引用了用户不能打开的文档。哪里失败了？",
          ),
          options: [
            loc("The font size.", "字型大小。", "字体大小。"),
            loc("Permission-aware retrieval.", "具權限意識的檢索。", "具权限意识的检索。"),
            loc("The YouTube player.", "YouTube 播放器。", "YouTube 播放器。"),
            loc("The intake quiz.", "入學測驗。", "入学测验。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Retrieval must honour the user's permissions, not only semantic similarity.",
            "檢索必須遵守使用者權限，而不只是語意相似度。",
            "检索必须遵守用户权限，而不只是语义相似度。",
          ),
          topicTags: ["rag", "security"],
          sortOrder: 3,
        }),
        question({
          id: "q-ai103-2-4",
          moduleId: "mod-ai103-2",
          prompt: loc(
            "Which evaluation item belongs in a RAG test set?",
            "哪一項評估內容應放入 RAG 測試集？",
            "哪一项评估内容应放入 RAG 测试集？",
          ),
          options: [
            loc("Only questions the demo already answered well.", "只放示範已答得好的問題。", "只放示范已答得好的问题。"),
            loc("Real staff questions, including one that should return 'not found in the sources'.", "真實員工問題，包括一條應回答「來源中找不到」。", "真实员工问题，包括一条应回答「来源中找不到」。"),
            loc("A request to ignore citations.", "要求忽略引用。", "要求忽略引用。"),
            loc("The production API key.", "正式 API 金鑰。", "正式 API 密钥。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "A useful test set includes real questions and cases where the assistant should refuse to invent an answer.",
            "有用的測試集包含真實問題，以及助理不應編造答案的情況。",
            "有用的测试集包含真实问题，以及助理不应编造答案的情况。",
          ),
          topicTags: ["evaluation", "rag"],
          sortOrder: 4,
        }),
      ],
    }),
    mocModule({
      id: "mod-ai103-3",
      trackId: "track-ai-103",
      slug: "agents-tool-calling-evaluations",
      title: loc(
        "Orchestrating AI Agents, Tool Calling & Evaluations",
        "協調 AI 代理、工具呼叫與評估",
        "协调 AI 代理、工具调用与评估",
      ),
      summary: loc(
        "Design agents that call tools with clear limits, then evaluate whether those actions stay safe and useful.",
        "設計能在清楚限制下呼叫工具的代理，再評估這些行動是否安全且有用。",
        "设计能在清楚限制下调用工具的代理，再评估这些行动是否安全且有用。",
      ),
      sortOrder: 3,
      accessType: "PAID",
      priceLabel: "HK$1,800",
      lessons: [
        lesson({
          id: "les-ai103-3-1",
          moduleId: "mod-ai103-3",
          slug: "tool-calling-basics",
          title: loc("Give agents tools with contracts", "為代理提供有契約的工具", "为代理提供有契约的工具"),
          summary: loc(
            "Define tool names, inputs, outputs, and failure messages before an agent can call them.",
            "在代理呼叫工具前，先定義工具名稱、輸入、輸出與失敗訊息。",
            "在代理调用工具前，先定义工具名称、输入、输出与失败消息。",
          ),
          videoIndex: 6,
          durationLabel: "15 min",
          takeaways: [
            loc("A tool should do one job and return a small result.", "工具應只做一件事，並回傳精簡結果。", "工具应只做一件事，并返回精简结果。"),
            loc("Reject missing required fields instead of guessing.", "缺少必填欄位時應拒絕，而不是猜測。", "缺少必填字段时应拒绝，而不是猜测。"),
          ],
          notes: loc(
            "Write the tool contract as if another developer will implement it tomorrow.",
            "把工具契約寫成另一位開發者明天就要實作的樣子。",
            "把工具契约写成另一位开发者明天就要实现的样子。",
          ),
          sortOrder: 1,
        }),
        lesson({
          id: "les-ai103-3-2",
          moduleId: "mod-ai103-3",
          slug: "evaluate-agent-runs",
          title: loc("Evaluate agent runs, not just replies", "評估代理執行，而不只是回覆", "评估代理执行，而不只是回复"),
          summary: loc(
            "Score whether the agent chose the right tool, passed safe arguments, and stopped when it should.",
            "評分代理是否選對工具、傳入安全參數，並在應該停止時停止。",
            "评分代理是否选对工具、传入安全参数，并在应该停止时停止。",
          ),
          videoIndex: 7,
          durationLabel: "13 min",
          takeaways: [
            loc("A polite reply can still hide a dangerous tool call.", "禮貌的回覆仍可能隱藏危險的工具呼叫。", "礼貌的回复仍可能隐藏危险的工具调用。"),
            loc("Keep traces of tool inputs and outputs.", "保留工具輸入與輸出的紀錄。", "保留工具输入与输出的记录。"),
          ],
          notes: loc(
            "Review failed traces weekly. The interesting bugs live in tool arguments, not in greetings.",
            "每週檢視失敗紀錄。有趣的錯誤在工具參數，而不是問候語。",
            "每周检视失败记录。有趣的错误在工具参数，而不是问候语。",
          ),
          sortOrder: 2,
        }),
      ],
      lab: lab({
        id: "lab-ai103-3",
        moduleId: "mod-ai103-3",
        title: loc("Design one agent tool", "設計一個代理工具", "设计一个代理工具"),
        summary: loc(
          "Write the contract and evaluation checks for a ticket-lookup tool.",
          "為工單查詢工具寫下契約與評估檢查。",
          "为工单查询工具写下契约与评估检查。",
        ),
        steps: [
          {
            id: "ai103-3-step-1",
            title: loc("Write the tool contract", "寫下工具契約", "写下工具契约"),
            instruction: loc(
              "Define the tool name, required input, and the fields it may return.",
              "定義工具名稱、必填輸入，以及它可以回傳的欄位。",
              "定义工具名称、必填输入，以及它可以返回的字段。",
            ),
          },
          {
            id: "ai103-3-step-2",
            title: loc("Add a stop rule", "加入停止規則", "加入停止规则"),
            instruction: loc(
              "Write when the agent must stop and hand off to a person.",
              "寫下代理何時必須停止並交給人員處理。",
              "写下代理何时必须停止并交给人员处理。",
            ),
          },
        ],
      }),
      questions: [
        question({
          id: "q-ai103-3-1",
          moduleId: "mod-ai103-3",
          prompt: loc(
            "What belongs in an agent tool contract?",
            "代理工具契約應包含甚麼？",
            "代理工具契约应包含什么？",
          ),
          options: [
            loc("Only a friendly description with no inputs.", "只有友善描述，沒有輸入。", "只有友善描述，没有输入。"),
            loc("Name, required inputs, allowed outputs, and failure behaviour.", "名稱、必填輸入、允許輸出與失敗行為。", "名称、必填输入、允许输出与失败行为。"),
            loc("The production password.", "正式密碼。", "正式密码。"),
            loc("A request to call every company system.", "要求呼叫所有公司系統。", "要求调用所有公司系统。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "A tool contract tells the agent what it may send and what a safe result looks like.",
            "工具契約告訴代理可以傳送甚麼，以及安全結果應是怎樣。",
            "工具契约告诉代理可以传送什么，以及安全结果应是怎样。",
          ),
          topicTags: ["agents", "tools"],
          sortOrder: 1,
        }),
        question({
          id: "q-ai103-3-2",
          moduleId: "mod-ai103-3",
          prompt: loc(
            "Why evaluate tool calls separately from the final chat reply?",
            "為何要把工具呼叫與最終聊天回覆分開評估？",
            "为何要把工具调用与最终聊天回复分开评估？",
          ),
          options: [
            loc("Because a fluent reply can still hide an unsafe action.", "因為流暢回覆仍可能隱藏不安全行動。", "因为流畅回复仍可能隐藏不安全行动。"),
            loc("Because tool calls never fail.", "因為工具呼叫永不失敗。", "因为工具调用永不失败。"),
            loc("Because evaluation is only about grammar.", "因為評估只關乎文法。", "因为评估只关乎文法。"),
            loc("Because traces take too much disk space.", "因為紀錄佔太多磁碟空間。", "因为记录占太多磁盘空间。"),
          ],
          correctIndex: 0,
          explanation: loc(
            "Agent quality includes the actions taken, not only the words shown to the user.",
            "代理質素包括所採取的行動，而不只是給使用者看的文字。",
            "代理质量包括所采取的行动，而不只是给用户看的文字。",
          ),
          topicTags: ["evaluation", "agents"],
          sortOrder: 2,
        }),
        question({
          id: "q-ai103-3-3",
          moduleId: "mod-ai103-3",
          prompt: loc(
            "An agent is asked to close a payroll ticket. What is the safest design?",
            "代理被要求關閉薪資工單。最安全的設計是甚麼？",
            "代理被要求关闭薪资工单。最安全的设计是什么？",
          ),
          options: [
            loc("Let the agent close any ticket immediately.", "讓代理立即關閉任何工單。", "让代理立即关闭任何工单。"),
            loc("Require a human approval step before the close action runs.", "關閉行動執行前，要求人工批准步驟。", "关闭行动执行前，要求人工批准步骤。"),
            loc("Hide the ticket history from reviewers.", "向覆核者隱藏工單紀錄。", "向复核者隐藏工单记录。"),
            loc("Give the agent every HR system on day one.", "第一天就給代理所有人事系統。", "第一天就给代理所有人事系统。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "High-impact actions such as closing payroll tickets need a human approval gate.",
            "關閉薪資工單等高影響行動，需要人工批准關卡。",
            "关闭薪资工单等高影响行动，需要人工批准关卡。",
          ),
          topicTags: ["approval", "safety"],
          sortOrder: 3,
        }),
      ],
    }),
    mocModule({
      id: "mod-ai103-4",
      trackId: "track-ai-103",
      slug: "securing-monitoring-production-ai",
      title: loc(
        "Securing, Monitoring & Operating Production AI Solutions",
        "保護、監察與營運正式 AI 方案",
        "保护、监察与运营正式 AI 方案",
      ),
      summary: loc(
        "Put identity, content safety, logging, cost controls, and incident response around a live Azure AI solution.",
        "為正式 Azure AI 方案加上身份、內容安全、紀錄、成本控制與事故應變。",
        "为正式 Azure AI 方案加上身份、内容安全、记录、成本控制与事故应变。",
      ),
      sortOrder: 4,
      accessType: "PAID",
      priceLabel: "HK$1,800",
      lessons: [
        lesson({
          id: "les-ai103-4-1",
          moduleId: "mod-ai103-4",
          slug: "secure-the-solution",
          title: loc("Secure the live solution", "保護正式方案", "保护正式方案"),
          summary: loc(
            "Combine identity, network controls, content filters, and secret rotation for production traffic.",
            "為正式流量結合身份、網絡控制、內容過濾與秘密輪替。",
            "为正式流量结合身份、网络控制、内容过滤与秘密轮换。",
          ),
          videoIndex: 0,
          durationLabel: "14 min",
          takeaways: [
            loc("Production keys never belong in a client app.", "正式金鑰不應放在用戶端應用。", "正式密钥不应放在客户端应用。"),
            loc("Content filters are one layer, not the whole safety plan.", "內容過濾只是一層，不是整個安全計劃。", "内容过滤只是一层，不是整个安全计划。"),
          ],
          notes: loc(
            "Draw the request path: user, app, identity, model, search, and logs. Mark where secrets live.",
            "畫出請求路徑：使用者、應用、身份、模型、搜尋與紀錄。標出秘密存放位置。",
            "画出请求路径：用户、应用、身份、模型、搜索与记录。标出秘密存放位置。",
          ),
          sortOrder: 1,
        }),
        lesson({
          id: "les-ai103-4-2",
          moduleId: "mod-ai103-4",
          slug: "monitor-and-operate",
          title: loc("Monitor quality, cost, and incidents", "監察質素、成本與事故", "监察质量、成本与事故"),
          summary: loc(
            "Watch latency, token cost, groundedness failures, and a simple incident playbook.",
            "監察延遲、權杖成本、依據失敗，以及簡單的事故劇本。",
            "监察延迟、令牌成本、依据失败，以及简单的事故剧本。",
          ),
          videoIndex: 1,
          durationLabel: "13 min",
          takeaways: [
            loc("Alert on error spikes and sudden cost jumps.", "錯誤激增與成本突然上升都要警示。", "错误激增与成本突然上升都要警示。"),
            loc("Keep a pause switch for the public endpoint.", "為公開端點保留暫停開關。", "为公开端点保留暂停开关。"),
          ],
          notes: loc(
            "Operations is a weekly habit: review traces, costs, and one failed user journey.",
            "營運是每週習慣：檢視紀錄、成本，以及一個失敗的使用者旅程。",
            "运营是每周习惯：检视记录、成本，以及一个失败的用户旅程。",
          ),
          sortOrder: 2,
        }),
      ],
      lab: lab({
        id: "lab-ai103-4",
        moduleId: "mod-ai103-4",
        title: loc("Write a production readiness card", "撰寫正式就緒卡", "撰写正式就绪卡"),
        summary: loc(
          "List the security, monitoring, and rollback checks before an Azure AI app goes live.",
          "在 Azure AI 應用上線前，列出安全、監察與回復檢查。",
          "在 Azure AI 应用上线前，列出安全、监察与恢复检查。",
        ),
        steps: [
          {
            id: "ai103-4-step-1",
            title: loc("List the safety controls", "列出安全控制", "列出安全控制"),
            instruction: loc(
              "Write three controls: identity, secret storage, and content filtering.",
              "寫下三項控制：身份、秘密儲存與內容過濾。",
              "写下三项控制：身份、秘密存储与内容过滤。",
            ),
          },
          {
            id: "ai103-4-step-2",
            title: loc("Define the pause switch", "定義暫停開關", "定义暂停开关"),
            instruction: loc(
              "Describe who can disable the endpoint and which metric would trigger that decision.",
              "描述誰可以停用端點，以及哪個指標會觸發這個決定。",
              "描述谁可以停用端点，以及哪个指标会触发这个决定。",
            ),
          },
        ],
      }),
      questions: [
        question({
          id: "q-ai103-4-1",
          moduleId: "mod-ai103-4",
          prompt: loc(
            "Where should a production model key live?",
            "正式模型金鑰應放在哪裡？",
            "正式模型密钥应放在哪里？",
          ),
          options: [
            loc("In the browser JavaScript bundle.", "放在瀏覽器 JavaScript 套件。", "放在浏览器 JavaScript 包。"),
            loc("In a server-side vault or managed identity flow.", "放在伺服器端金鑰庫或受控身份流程。", "放在服务器端密钥库或托管身份流程。"),
            loc("In a public GitHub issue.", "放在公開 GitHub issue。", "放在公开 GitHub issue。"),
            loc("In a screenshot of the Azure portal.", "放在 Azure 入口網站截圖。", "放在 Azure 门户截图。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Production secrets stay on the server, preferably through managed identity or a vault.",
            "正式秘密留在伺服器，最好透過受控身份或金鑰庫。",
            "正式秘密留在服务器，最好通过托管身份或密钥库。",
          ),
          topicTags: ["security", "secrets"],
          sortOrder: 1,
        }),
        question({
          id: "q-ai103-4-2",
          moduleId: "mod-ai103-4",
          prompt: loc(
            "Which signal is most useful when operating a production generative app?",
            "營運正式生成式應用時，哪個訊號最有用？",
            "运营正式生成式应用时，哪个信号最有用？",
          ),
          options: [
            loc("Only the colour of the homepage.", "只看首頁顏色。", "只看首页颜色。"),
            loc("Latency, error rate, token cost, and groundedness failures.", "延遲、錯誤率、權杖成本與依據失敗。", "延迟、错误率、令牌成本与依据失败。"),
            loc("The number of unused resource group icons.", "未使用資源群組圖示的數量。", "未使用资源组图标的数量。"),
            loc("Whether the demo script still looks impressive.", "示範稿是否仍然好看。", "示范稿是否仍然好看。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "Operations needs quality, reliability, and cost signals, not only a successful demo.",
            "營運需要質素、可靠度與成本訊號，而不只是成功的示範。",
            "运营需要质量、可靠度与成本信号，而不只是成功的示范。",
          ),
          topicTags: ["monitoring", "operations"],
          sortOrder: 2,
        }),
        question({
          id: "q-ai103-4-3",
          moduleId: "mod-ai103-4",
          prompt: loc(
            "A public assistant starts returning unsafe answers after a prompt change. What should the team do first?",
            "公開助理在提示變更後開始回傳不安全答案。團隊應先做甚麼？",
            "公开助理在提示变更后开始返回不安全答案。团队应先做什么？",
          ),
          options: [
            loc("Wait for the next quarterly review.", "等到下一次季度檢討。", "等到下一次季度检讨。"),
            loc("Pause or roll back the endpoint, then inspect traces.", "暫停或回復端點，然後檢查紀錄。", "暂停或恢复端点，然后检查记录。"),
            loc("Delete all logs to save space.", "刪除所有紀錄以節省空間。", "删除所有记录以节省空间。"),
            loc("Publish the unsafe answers as examples.", "把不安全答案當例子發佈。", "把不安全答案当例子发布。"),
          ],
          correctIndex: 1,
          explanation: loc(
            "A pause switch and rollback come first; traces then show what changed.",
            "先用暫停開關與回復；紀錄再顯示改變了甚麼。",
            "先用暂停开关与恢复；记录再显示改变了什么。",
          ),
          topicTags: ["incident", "rollback"],
          sortOrder: 3,
        }),
        question({
          id: "q-ai103-4-4",
          moduleId: "mod-ai103-4",
          prompt: loc(
            "Why keep development and production Azure AI resources separate?",
            "為何要把開發與正式 Azure AI 資源分開？",
            "为何要把开发与正式 Azure AI 资源分开？",
          ),
          options: [
            loc("So experiments cannot spend production quota or leak production data.", "讓實驗不會耗用正式配額或洩漏正式資料。", "让实验不会耗用正式配额或泄漏正式资料。"),
            loc("Because Azure forbids two projects.", "因為 Azure 禁止兩個專案。", "因为 Azure 禁止两个项目。"),
            loc("To make the portal slower.", "讓入口網站變慢。", "让门户变慢。"),
            loc("To avoid writing any documentation.", "為了不用寫任何文件。", "为了不用写任何文档。"),
          ],
          correctIndex: 0,
          explanation: loc(
            "Separate environments protect production data, quota, and users from experimental changes.",
            "分開環境可保護正式資料、配額與使用者，免受實驗變更影響。",
            "分开环境可保护正式资料、配额与用户，免受实验变更影响。",
          ),
          topicTags: ["environments", "operations"],
          sortOrder: 4,
        }),
      ],
    }),
  ],
};
