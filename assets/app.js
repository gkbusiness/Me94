(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const STORAGE_KEY = "businessos.prototype.v1";
  const copy = {
    en: {
      demoMode:"DEMO MODE",overview:"Overview",customers:"Customers",tasks:"Tasks",modules:"Modules",
      prototypeNotice:"Local prototype:",prototypeText:"Sample records are stored only in this browser. This is not a secure multi-user service.",
      workspace:"WORKSPACE",goodMorning:"Good morning",overviewSubtitle:"A clear view of what's happening in your business.",
      totalCustomers:"Total customers",openTasks:"Open tasks",completedTasks:"Completed tasks",demoMetric:"Demo workspace data",
      stayOnTrack:"Keep work moving",smallSteps:"Progress, one step at a time",workQueue:"WORK QUEUE",recentTasks:"Recent tasks",
      viewAll:"View all",yourBusiness:"YOUR BUSINESS, IN FOCUS",oneWorkspace:"One workspace.<br>More clarity.",
      workspaceDescription:"Bring customer relationships and everyday work into one simple view.",manageCustomers:"Manage customers",
      relationships:"RELATIONSHIPS",customersSubtitle:"Keep important customer details close at hand.",addCustomer:"＋ Add customer",
      searchCustomers:"Search customers…",name:"Name",company:"Company",email:"Email",status:"Status",
      noCustomers:"No customers yet. Add your first customer.",execution:"EXECUTION",tasksSubtitle:"A simple list to keep the next action visible.",
      addTask:"＋ Add task",yourTasks:"Your tasks",noTasks:"No tasks yet. Add a task to get started.",platform:"PLATFORM",
      modulesSubtitle:"The planned BusinessOS product areas.",footerNote:"Built for clarity. Prototype build.",
      newCustomer:"New customer",cancel:"Cancel",saveCustomer:"Save customer",newTask:"New task",taskTitle:"Task title",
      dueDate:"Due date",saveTask:"Save task",crm:"Customer relationships",crmDesc:"Leads, contacts and relationship history.",
      projects:"Projects & tasks",projectsDesc:"Milestones, assignments and team progress.",finance:"Finance operations",
      financeDesc:"Quotes, orders, invoices and expenses.",inventory:"Inventory",inventoryDesc:"Products, stock, vendors and fulfillment.",
      website:"Website studio",websiteDesc:"Pages, forms, content and publishing.",people:"People & learning",
      peopleDesc:"Staff onboarding, knowledge and academy.",support:"Customer support",supportDesc:"Requests, tickets and customer feedback.",
      analytics:"Analytics",analyticsDesc:"Business insights and exportable reports.",ai:"AI & automation",
      aiDesc:"Permission-aware assistants and approved workflows.",planned:"PLANNED",due:"Due",noDue:"No due date",
      active:"Active",savedCustomer:"Customer saved in this browser.",savedTask:"Task saved in this browser.",
      customerRequired:"Please enter a customer name.",taskRequired:"Please enter a task title.",languageChanged:"Language changed.",
      searchEmpty:"No matching customers.",taskDone:"Task marked complete.",taskReopened:"Task reopened."
    },
    hi: {
      demoMode:"डेमो मोड",overview:"अवलोकन",customers:"ग्राहक",tasks:"कार्य",modules:"मॉड्यूल",
      prototypeNotice:"स्थानीय प्रोटोटाइप:",prototypeText:"नमूना रिकॉर्ड केवल इसी ब्राउज़र में सेव होते हैं। यह सुरक्षित मल्टी-यूज़र सेवा नहीं है।",
      workspace:"कार्यस्थल",goodMorning:"सुप्रभात",overviewSubtitle:"आपके व्यवसाय में क्या हो रहा है, उसकी एक साफ़ झलक।",
      totalCustomers:"कुल ग्राहक",openTasks:"बाकी कार्य",completedTasks:"पूरे हुए कार्य",demoMetric:"डेमो वर्कस्पेस डेटा",
      stayOnTrack:"काम आगे बढ़ाते रहें",smallSteps:"छोटे कदम, लगातार प्रगति",workQueue:"कार्य सूची",recentTasks:"हाल के कार्य",
      viewAll:"सभी देखें",yourBusiness:"आपका व्यवसाय, एक नज़र में",oneWorkspace:"एक वर्कस्पेस।<br>ज़्यादा स्पष्टता।",
      workspaceDescription:"ग्राहक संबंधों और रोज़मर्रा के काम को एक सरल जगह पर रखें।",manageCustomers:"ग्राहक प्रबंधित करें",
      relationships:"ग्राहक संबंध",customersSubtitle:"ग्राहकों की ज़रूरी जानकारी पास रखें।",addCustomer:"＋ ग्राहक जोड़ें",
      searchCustomers:"ग्राहक खोजें…",name:"नाम",company:"कंपनी",email:"ईमेल",status:"स्थिति",
      noCustomers:"अभी कोई ग्राहक नहीं है। पहला ग्राहक जोड़ें।",execution:"काम",tasksSubtitle:"अगला काम हमेशा स्पष्ट रखें।",
      addTask:"＋ कार्य जोड़ें",yourTasks:"आपके कार्य",noTasks:"अभी कोई कार्य नहीं है। शुरू करने के लिए कार्य जोड़ें।",
      platform:"प्लेटफ़ॉर्म",modulesSubtitle:"BusinessOS के प्रस्तावित उत्पाद क्षेत्र।",footerNote:"स्पष्टता के लिए बनाया गया। प्रोटोटाइप।",
      newCustomer:"नया ग्राहक",cancel:"रद्द करें",saveCustomer:"ग्राहक सेव करें",newTask:"नया कार्य",taskTitle:"कार्य का नाम",
      dueDate:"अंतिम तारीख",saveTask:"कार्य सेव करें",crm:"ग्राहक संबंध",crmDesc:"लीड, संपर्क और संबंध इतिहास।",
      projects:"प्रोजेक्ट और कार्य",projectsDesc:"माइलस्टोन, ज़िम्मेदारियाँ और टीम की प्रगति।",finance:"वित्तीय संचालन",
      financeDesc:"कोटेशन, ऑर्डर, इनवॉइस और खर्च।",inventory:"इन्वेंटरी",inventoryDesc:"उत्पाद, स्टॉक, विक्रेता और डिलीवरी।",
      website:"वेबसाइट स्टूडियो",websiteDesc:"पेज, फ़ॉर्म, सामग्री और प्रकाशन।",people:"टीम और सीखना",
      peopleDesc:"कर्मचारी ऑनबोर्डिंग, ज्ञान और अकादमी।",support:"ग्राहक सहायता",supportDesc:"अनुरोध, टिकट और ग्राहक प्रतिक्रिया।",
      analytics:"एनालिटिक्स",analyticsDesc:"व्यावसायिक जानकारी और रिपोर्ट।",ai:"AI और ऑटोमेशन",
      aiDesc:"अनुमति-आधारित सहायक और स्वीकृत वर्कफ़्लो।",planned:"प्रस्तावित",due:"तारीख",noDue:"तारीख तय नहीं",
      active:"सक्रिय",savedCustomer:"ग्राहक इस ब्राउज़र में सेव हुआ।",savedTask:"कार्य इस ब्राउज़र में सेव हुआ।",
      customerRequired:"कृपया ग्राहक का नाम लिखें।",taskRequired:"कृपया कार्य का नाम लिखें।",languageChanged:"भाषा बदल गई।",
      searchEmpty:"कोई मेल खाता ग्राहक नहीं मिला।",taskDone:"कार्य पूरा चिह्नित हुआ।",taskReopened:"कार्य फिर से खोल दिया गया।"
    }
  };
  const moduleData = [
    ["♧","crm","crmDesc"],["▦","projects","projectsDesc"],["₹","finance","financeDesc"],
    ["▤","inventory","inventoryDesc"],["◇","website","websiteDesc"],["◎","people","peopleDesc"],
    ["♡","support","supportDesc"],["⌁","analytics","analyticsDesc"],["✦","ai","aiDesc"]
  ];
  const seed = {
    customers:[
      {id:"c1",name:"Aarav Sharma",company:"Northstar Studio",email:"aarav@example.test"},
      {id:"c2",name:"Meera Patel",company:"Meera Organics",email:"meera@example.test"},
      {id:"c3",name:"Kabir Foods",company:"Kabir Foods",email:"hello@example.test"}
    ],
    tasks:[
      {id:"t1",title:"Review new customer enquiries",due:"",done:false},
      {id:"t2",title:"Prepare weekly business update",due:"",done:false},
      {id:"t3",title:"Organise project documents",due:"",done:true}
    ]
  };
  let state = loadState();
  let language = localStorage.getItem("businessos.language") === "hi" ? "hi" : "en";
  let toastTimer;
  function loadState(){
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if(saved && Array.isArray(saved.customers) && Array.isArray(saved.tasks)) return saved;
    } catch (_) {}
    return structuredClone(seed);
  }
  function persist(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  function t(key){ return copy[language][key] || copy.en[key] || key; }
  function safe(value){ return String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch])); }
  function showToast(message){
    const node=$("#toast"); node.textContent=message; node.classList.add("show");
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>node.classList.remove("show"),2300);
  }
  function applyLanguage(){
    document.documentElement.lang=language;
    $$("[data-i18n]").forEach(node=>{
      const key=node.dataset.i18n;
      node.innerHTML=t(key);
    });
    $$("[data-i18n-placeholder]").forEach(node=>node.placeholder=t(node.dataset.i18nPlaceholder));
    $("#languageButton").textContent=language==="en"?"हिंदी":"English";
    $("#languageButton").setAttribute("aria-label",language==="en"?"Switch to Hindi":"Switch to English");
    render();
  }
  function navigate(view){
    $$(".view").forEach(node=>node.classList.toggle("active",node.id==="view-"+view));
    $$(".nav-link").forEach(node=>node.classList.toggle("active",node.dataset.view===view));
    const heading=$("#view-"+view+" h1"); if(heading) heading.focus?.({preventScroll:true});
  }
  function renderMetrics(){
    $("#customerMetric").textContent=state.customers.length;
    $("#taskMetric").textContent=state.tasks.filter(x=>!x.done).length;
    $("#doneMetric").textContent=state.tasks.filter(x=>x.done).length;
  }
  function renderCustomers(){
    const query=$("#customerSearch").value.trim().toLowerCase();
    const list=state.customers.filter(c=>[c.name,c.company,c.email].join(" ").toLowerCase().includes(query));
    $("#customerRows").innerHTML=list.map(c=>`<tr><td>${safe(c.name)}</td><td>${safe(c.company||"—")}</td><td>${safe(c.email||"—")}</td><td><span class="status-tag">${t("active")}</span></td></tr>`).join("");
    $("#customerCount").textContent=state.customers.length;
    $("#customerEmpty").classList.toggle("hidden",list.length!==0);
    $("#customerEmpty").textContent=query?t("searchEmpty"):t("noCustomers");
  }
  function taskMarkup(task){
    return `<div class="task-row ${task.done?"done":""}"><input class="task-check" type="checkbox" data-task-id="${safe(task.id)}" ${task.done?"checked":""} aria-label="${safe(task.title)}"><div class="task-copy"><strong>${safe(task.title)}</strong><small>${task.due?t("due")+" · "+safe(task.due):t("noDue")}</small></div></div>`;
  }
  function renderTasks(){
    $("#taskRows").innerHTML=state.tasks.map(taskMarkup).join("");
    $("#overviewTasks").innerHTML=state.tasks.slice(0,4).map(taskMarkup).join("");
    $("#taskCount").textContent=state.tasks.length;
    $("#taskEmpty").classList.toggle("hidden",state.tasks.length!==0);
    renderMetrics();
  }
  function renderModules(){
    $("#moduleGrid").innerHTML=moduleData.map(([icon,title,desc])=>`<article class="module-card"><div class="module-icon" aria-hidden="true">${icon}</div><h3>${t(title)}</h3><p>${t(desc)}</p><span class="planned">${t("planned")}</span></article>`).join("");
  }
  function render(){
    renderMetrics(); renderCustomers(); renderTasks(); renderModules();
    $("#todayLabel").textContent=new Intl.DateTimeFormat(language==="hi"?"hi-IN":"en-IN",{dateStyle:"medium"}).format(new Date());
  }
  function addCustomer(form){
    const data=new FormData(form); const name=String(data.get("name")||"").trim();
    if(!name){showToast(t("customerRequired"));return;}
    state.customers.unshift({id:crypto.randomUUID(),name,company:String(data.get("company")||"").trim(),email:String(data.get("email")||"").trim()});
    persist();form.reset();$("#customerDialog").close();render();showToast(t("savedCustomer"));
  }
  function addTask(form){
    const data=new FormData(form);const title=String(data.get("title")||"").trim();
    if(!title){showToast(t("taskRequired"));return;}
    state.tasks.unshift({id:crypto.randomUUID(),title,due:String(data.get("due")||""),done:false});
    persist();form.reset();$("#taskDialog").close();render();showToast(t("savedTask"));
  }
  document.addEventListener("click",event=>{
    const nav=event.target.closest("[data-view]");if(nav)navigate(nav.dataset.view);
    const go=event.target.closest("[data-go]");if(go)navigate(go.dataset.go);
    const close=event.target.closest("[data-close]");if(close)$("#"+close.dataset.close).close();
    const check=event.target.closest("[data-task-id]");
    if(check){const task=state.tasks.find(x=>x.id===check.dataset.taskId);if(task){task.done=check.checked;persist();render();showToast(task.done?t("taskDone"):t("taskReopened"));}}
  });
  $("#languageButton").addEventListener("click",()=>{language=language==="en"?"hi":"en";localStorage.setItem("businessos.language",language);applyLanguage();showToast(t("languageChanged"));});
  $("#addCustomerButton").addEventListener("click",()=>$("#customerDialog").showModal());
  $("#addTaskButton").addEventListener("click",()=>$("#taskDialog").showModal());
  $("#customerForm").addEventListener("submit",event=>{event.preventDefault();addCustomer(event.currentTarget);});
  $("#taskForm").addEventListener("submit",event=>{event.preventDefault();addTask(event.currentTarget);});
  $("#customerSearch").addEventListener("input",renderCustomers);
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js").catch(() => {
        // The app remains usable online if offline support cannot be registered.
      });
    });
  }
  applyLanguage();
})();