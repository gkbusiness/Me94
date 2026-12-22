(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const STORAGE_KEY = "businessos.prototype.v1";
  const copy = {
    en: {
      demoMode:"DEMO MODE",overview:"Overview",customers:"Customers",tasks:"Tasks",modules:"Modules",experience:"Experience Center",experienceTitle:"Explore what your business can become.",experienceSubtitle:"Discover, compare and preview business experiences before you build.",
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
      demoMode:"डेमो मोड",overview:"अवलोकन",customers:"ग्राहक",tasks:"कार्य",modules:"मॉड्यूल",experience:"अनुभव केंद्र",experienceTitle:"अपने व्यवसाय की संभावनाएँ खोजें।",experienceSubtitle:"बनाने से पहले अनुभवों को खोजें, तुलना करें और प्रीव्यू देखें।",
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
  const icon = path => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${path}" /></svg>`;
  const moduleData = [
    [icon("M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M20 8v6 M23 11h-6"),"crm","crmDesc"],
    [icon("M8 6h13 M8 12h13 M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01"),"projects","projectsDesc"],
    [icon("M12 2v20 M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"),"finance","financeDesc"],
    [icon("M3 7 12 3l9 4-9 4-9-4 M3 12l9 4 9-4 M3 17l9 4 9-4"),"inventory","inventoryDesc"],
    [icon("M3 4h18v16H3z M3 9h18 M8 4v5"),"website","websiteDesc"],
    [icon("M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M20 8v6 M23 11h-6"),"people","peopleDesc"],
    [icon("M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z"),"support","supportDesc"],
    [icon("M3 3v18h18 M7 14l4-4 4 4 6-7"),"analytics","analyticsDesc"],
    [icon("M12 3v3 M12 18v3 M3 12h3 M18 12h3 M5.6 5.6l2.1 2.1 M16.3 16.3l2.1 2.1 M18.4 5.6l-2.1 2.1 M7.7 16.3l-2.1 2.1 M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"),"ai","aiDesc"]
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
    ],
    projects:[], products:[], invoices:[], expenses:[], employees:[], tickets:[], campaigns:[], report:null
  };
  let state = loadState();
  let language = localStorage.getItem("businessos.language") === "hi" ? "hi" : "en";
  let toastTimer;
  let remoteMode = false;
  const apiBase = () => (localStorage.getItem("businessos.apiBase") || "").replace(/\/$/, "");
  const organizationId = () => localStorage.getItem("businessos.organizationId") || "";
  async function api(path, options = {}) {
    const response = await fetch(apiBase() + path, { ...options, credentials: "include", headers: { "Content-Type": "application/json", ...(options.headers || {}) } });
    if (!response.ok) { const body = await response.json().catch(() => ({})); throw new Error(body.error || `API error ${response.status}`); }
    return response.status === 204 ? null : response.json();
  }
  async function loadRemoteData() {
    const root = `/api/v1/organizations/${encodeURIComponent(organizationId())}`;
    const paths=["customers","tasks","projects","products","invoices","expenses","employees","tickets","campaigns","reports/summary"];
    const results=await Promise.all(paths.map(path=>api(root+"/"+path)));
    const [customers,tasks,projects,products,invoices,expenses,employees,tickets,campaigns,report]=results;
    state.customers=customers.customers.map(c=>({id:c.id,name:c.name,company:c.company,email:c.email,status:c.status}));
    state.tasks=tasks.tasks.map(t=>({id:t.id,title:t.title,due:t.due_date||"",done:t.status==="done"}));
    state.projects=projects.projects.map(p=>({id:p.id,name:p.name,description:p.description||"",status:p.status,due:p.due_date||""}));
    state.products=products.products;state.invoices=invoices.invoices;state.expenses=expenses.expenses;state.employees=employees.employees;state.tickets=tickets.tickets;state.campaigns=campaigns.campaigns;state.report=report;
    remoteMode = true;
    render();
  }
  function loadState(){
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if(saved && Array.isArray(saved.customers) && Array.isArray(saved.tasks)) return { ...seed, ...saved, projects:Array.isArray(saved.projects)?saved.projects:[], products:Array.isArray(saved.products)?saved.products:[], invoices:Array.isArray(saved.invoices)?saved.invoices:[], expenses:Array.isArray(saved.expenses)?saved.expenses:[], employees:Array.isArray(saved.employees)?saved.employees:[], tickets:Array.isArray(saved.tickets)?saved.tickets:[], campaigns:Array.isArray(saved.campaigns)?saved.campaigns:[] };
    } catch (_) {}
    return structuredClone(seed);
  }
  function persist(){ if (!remoteMode) localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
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
    $(".view").forEach(node=>node.classList.toggle("active",node.id==="view-"+view));
    $$(".nav-link").forEach(node=>node.classList.toggle("active",node.dataset.view===view));
    const heading=$("#view-"+view+" h1"); if(heading) heading.focus?.({preventScroll:true});
  }
  function renderMetrics(){
    $("#customerMetric").textContent=state.customers.length;
    const revenue=$("#revenueMetric");if(revenue)revenue.textContent=state.report?money(state.report.invoiced):"—";
    $("#taskMetric").textContent=state.tasks.filter(x=>!x.done).length;
    $("#doneMetric").textContent=state.tasks.filter(x=>x.done).length;
  }
  async function inviteCustomer(customerId,button){
    if(!remoteMode||!organizationId())return showToast("Connect an Owner workspace first.");
    button.disabled=true;
    try{
      const result=await api("/api/v1/organizations/"+encodeURIComponent(organizationId())+"/customer-invitations",{method:"POST",body:JSON.stringify({customerId})});
      const link=new URL(result.activationUrl);link.searchParams.set("api",apiBase());window.prompt("Share this single-use customer activation link (expires in 48 hours):",link.toString());
      showToast("Customer invitation created. Share the link securely.");
    }catch(error){showToast(error.message);}
    finally{button.disabled=false;}
  }
  async function inviteStaff(form){
    const status=$("#staffInviteMessage");
    if(!remoteMode||!organizationId()){status.textContent="Connect a live Owner workspace before sending invitations.";return;}
    const data=new FormData(form),email=String(data.get("email")||"").trim();
    const permissions=["tasks.read"];if(data.get("updateStatus")==="yes")permissions.push("tasks.update_status");
    const button=form.querySelector("button[type=submit]");button.disabled=true;status.textContent="Sending invitation…";
    try{
      const result=await api("/api/v1/organizations/"+encodeURIComponent(organizationId())+"/staff-invitations",{method:"POST",body:JSON.stringify({email,permissions})});
      if(result.developmentActionUrl)window.prompt("Development staff invitation link (single-use, expires in 48 hours):",result.developmentActionUrl);
      status.textContent=result.developmentActionUrl?"Development invitation created. Share the link securely.":"Invitation email sent to "+email+".";
      form.reset();showToast("Staff invitation created.");
    }catch(error){status.textContent=error.message;showToast(error.message);}
    finally{button.disabled=false;}
  }
  function renderCustomers(){
    const query=$("#customerSearch").value.trim().toLowerCase();
    const list=state.customers.filter(c=>[c.name,c.company,c.email].join(" ").toLowerCase().includes(query));
    $("#customerRows").innerHTML=list.map(c=>`<tr><td>${safe(c.name)}</td><td>${safe(c.company||"—")}</td><td>${safe(c.email||"—")}</td><td><span class="status-tag">${t("active")}</span></td><td>${remoteMode&&c.email?`<button class="secondary-button" type="button" data-invite-customer="${safe(c.id)}">Invite to portal</button>`:"—"}</td></tr>`).join("");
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
  function renderProjects(){
    const node=$("#projectRows"); if(!node)return;
    const labels={planned:"Planned",active:"Active",on_hold:"On hold",completed:"Completed",archived:"Archived"};
    node.innerHTML=state.projects.map(project=>"<article class=\"panel project-record\"><div class=\"panel-heading\"><div><p class=\"eyebrow\">PROJECT</p><h2>"+safe(project.name)+"</h2></div><label><span class=\"sr-only\">Project status</span><select data-project-status=\""+safe(project.id)+"\" aria-label=\"Status for "+safe(project.name)+"\">"+Object.entries(labels).map(([value,label])=>"<option value=\""+value+"\" "+(project.status===value?"selected":"")+">"+label+"</option>").join("")+"</select></label></div><p class=\"muted\">"+safe(project.description||"No project description added.")+"</p><p class=\"project-meta\">"+(project.due?"Due "+safe(project.due):"No due date")+"</p></article>").join("");
    $("#projectCount").textContent=state.projects.length;
    $("#projectEmpty").classList.toggle("hidden",state.projects.length!==0);
  }
  const resourceConfig={
    products:{title:"Inventory · Products",path:"products",key:"products",singular:"product",fields:[["sku","SKU","text"],["name","Product name","text"],["description","Description","textarea"],["unitPrice","Unit price (₹)","number"],["quantityOnHand","Quantity on hand","number"],["reorderLevel","Reorder level","number"]]},
    invoices:{title:"Finance · Invoices",path:"invoices",key:"invoices",singular:"invoice",fields:[["invoiceNumber","Invoice number","text"],["issueDate","Issue date","date"],["dueDate","Due date","date"],["subtotal","Subtotal (₹)","number"],["tax","Tax (₹)","number"],["notes","Notes","textarea"]]},
    expenses:{title:"Finance · Expenses",path:"expenses",key:"expenses",singular:"expense",fields:[["description","Description","text"],["category","Category","text"],["amount","Amount (₹)","number"],["expenseDate","Expense date","date"],["vendor","Vendor","text"]]},
    employees:{title:"People · Team",path:"employees",key:"employees",singular:"employee",fields:[["fullName","Full name","text"],["email","Email","email"],["jobTitle","Job title","text"],["department","Department","text"],["employmentStatus","Employment status","select",["active","on_leave","inactive"]],["startDate","Start date","date"]],statusField:"employmentStatus"},
    tickets:{title:"Support · Tickets",path:"tickets",key:"tickets",singular:"ticket",fields:[["subject","Subject","text"],["description","Description","textarea"],["priority","Priority","select",["low","normal","high","urgent"]],["status","Status","select",["open","in_progress","waiting","resolved","closed"]]],statusField:"status"},
    campaigns:{title:"Marketing · Campaigns",path:"campaigns",key:"campaigns",singular:"campaign",fields:[["name","Campaign name","text"],["channel","Channel","text"],["status","Status","select",["draft","scheduled","active","paused","completed"]],["budget","Budget (₹)","number"]],statusField:"status"}
  };
  const resourceFields=(config)=>config.fields.map(([key,label,type,options])=>`<label><span>${safe(label)}</span>${type==="textarea"?`<textarea name="${key}" rows="3" maxlength="10000"></textarea>`:type==="select"?`<select name="${key}">${options.map(value=>`<option value="${value}">${value.replaceAll("_"," ")}</option>`).join("")}</select>`:`<input name="${key}" type="${type}" ${type==="number"?"min=\"0\" step=\"0.01\"":""} ${["text","email"].includes(type)?"maxlength=\"240\"":""} ${["sku","name","invoiceNumber","description","fullName","email","subject"].includes(key)?"required":""}>`}</label>`).join("");
  function money(value){return new Intl.NumberFormat(language==="hi"?"hi-IN":"en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2}).format(Number(value||0));}
  function renderResource(key){
    const config=resourceConfig[key],node=$("#"+key+"Rows");if(!node)return;const records=state[key]||[];
    node.innerHTML=records.map(record=>{const title=record.name||record.full_name||record.fullName||record.invoice_number||record.invoiceNumber||record.description||record.subject||record.sku||"Record";const details=key==="products"?`SKU ${safe(record.sku)} · ${Number(record.quantity_on_hand??record.quantityOnHand??0)} in stock · ${money(record.unit_price??record.unitPrice)}`:key==="invoices"?`${safe(record.invoice_number||record.invoiceNumber)} · ${money(record.total??((Number(record.subtotal)||0)+(Number(record.tax)||0)))} · ${safe(record.status||"draft")}`:key==="expenses"?`${safe(record.category)} · ${money(record.amount)} · ${safe(record.vendor||"")}`:key==="employees"?`${safe(record.job_title||record.jobTitle||"Team member")} · ${safe(record.department||"")} · ${safe(record.email)}`:key==="tickets"?`${safe(record.priority)} priority · ${safe(record.status)}`:`${safe(record.channel)} · ${money(record.budget)} · ${safe(record.status)}`;
      const status=config.statusField?`<label class="record-status"><span class="sr-only">Update ${safe(config.singular)} status</span><select data-resource-status="${key}" data-record-id="${safe(record.id)}" aria-label="Update ${safe(title)} status">${config.fields.find(f=>f[0]===config.statusField)[3].map(v=>`<option value="${v}" ${record[config.statusField]===v?"selected":""}>${v.replaceAll("_"," ")}</option>`).join("")}</select></label>`:"";
      return `<article class="panel resource-card"><div><h3>${safe(title)}</h3><p>${details}</p></div>${status}</article>`;}).join("");
    $("#"+key+"Count").textContent=records.length+" records";$("#"+key+"Empty").classList.toggle("hidden",records.length>0);
  }
  function renderOperations(){Object.keys(resourceConfig).forEach(renderResource);const report=state.report;if(report){$("#reportMetrics").innerHTML=[["Customers",report.customers],["Open tasks",report.openTasks],["Active products",report.activeProducts],["Low stock",report.lowStock],["Invoiced",money(report.invoiced)],["Expenses",money(report.expenses)],["Open tickets",report.openTickets]].map(([label,value])=>`<article class="metric-card"><span class="metric-label">${label}</span><strong>${safe(value)}</strong></article>`).join("");}else $("#reportMetrics").innerHTML=`<p class="muted">Connect an authenticated workspace to view live reports. Demo mode does not invent business metrics.</p>`;}
  function openResourceForm(key){const config=resourceConfig[key];let dialog=$("#resourceDialog");if(!dialog){dialog=document.createElement("dialog");dialog.id="resourceDialog";dialog.className="modal";document.body.append(dialog);}dialog.innerHTML=`<form id="resourceForm"><div class="modal-heading"><h2>New ${safe(config.singular)}</h2><button class="icon-button" type="button" data-close-resource aria-label="Close">×</button></div>${resourceFields(config)}<div class="modal-actions"><button class="secondary-button" type="button" data-close-resource>Cancel</button><button class="primary-button" type="submit">Save ${safe(config.singular)}</button></div></form>`;dialog.showModal();dialog.querySelectorAll("[data-close-resource]").forEach(button=>button.addEventListener("click",()=>dialog.close()));dialog.querySelector("form").addEventListener("submit",event=>{event.preventDefault();saveResource(key,event.currentTarget);});}
  async function saveResource(key,form){const config=resourceConfig[key],data=new FormData(form),record={};for(const [field,,type] of config.fields){const value=String(data.get(field)||"").trim();if(type==="number")record[field]=value===""?0:Number(value);else if(value!=="")record[field]=value;}
    if(key==="invoices")record.currency="INR";
    try{if(remoteMode){const root="/api/v1/organizations/"+encodeURIComponent(organizationId());const result=await api(root+"/"+config.path,{method:"POST",body:JSON.stringify(record)});state[key].unshift(result[config.singular]);}else state[key].unshift({id:crypto.randomUUID(),...record,created_at:new Date().toISOString(),total:key==="invoices"?(record.subtotal||0)+(record.tax||0):undefined});
      persist();$("#resourceDialog").close();renderOperations();showToast(config.singular+" saved "+(remoteMode?"to workspace.":"in this browser."));
    }catch(error){showToast(error.message);}}
  async function updateResourceStatus(key,id,status){const config=resourceConfig[key],record=state[key].find(item=>item.id===id);if(!record)return;const previous=record[config.statusField];record[config.statusField]=status;try{if(remoteMode){const root="/api/v1/organizations/"+encodeURIComponent(organizationId());await api(root+"/"+config.path+"/"+encodeURIComponent(id),{method:"PATCH",body:JSON.stringify({[config.statusField]:status})});}persist();renderResource(key);showToast("Status updated.");}catch(error){record[config.statusField]=previous;renderResource(key);showToast(error.message);}}
  document.addEventListener("change",event=>{const select=event.target.closest("[data-resource-status]");if(select)updateResourceStatus(select.dataset.resourceStatus,select.dataset.recordId,select.value);});
  function renderModules(){
    const destinations={crm:"customers",projects:"projects",finance:"finance",inventory:"inventory",website:"modules",people:"people",support:"support",analytics:"analytics",ai:"modules"};
    $("#moduleGrid").innerHTML=moduleData.map(([symbol,title,desc])=>`<button class="module-card module-card-action" type="button" data-module-go="${destinations[title]||"modules"}"><div class="module-icon">${symbol}</div><h3>${t(title)}</h3><p>${t(desc)}</p><span class="planned">${destinations[title]&&destinations[title]!=="modules"?"Open workspace":"Explore roadmap"}</span></button>`).join("");
    $("#moduleGrid [data-module-go]").forEach(button=>button.addEventListener("click",()=>navigate(button.dataset.moduleGo)));
  }
  function renderOverviewCustomers(){
    const node=$("#overviewCustomers"); if(!node)return;
    const items=state.customers.slice(0,4);
    node.innerHTML=items.map(c=>'<div class="overview-customer"><span class="customer-avatar">'+safe((c.name||"?").trim().slice(0,1).toUpperCase())+'</span><span class="overview-customer-copy"><strong>'+safe(c.name)+'</strong><small>'+safe(c.company||c.email||"Customer")+'</small></span><span class="customer-status">'+t("active")+'</span></div>').join("");
    if(!items.length)node.innerHTML='<p class="customer-empty">Your recent customer list will appear here.</p>';
  }
  function render(){
    renderMetrics(); renderCustomers(); renderOverviewCustomers(); renderTasks(); renderProjects(); renderModules(); renderOperations();
    $("#todayLabel").textContent=new Intl.DateTimeFormat(language==="hi"?"hi-IN":"en-IN",{dateStyle:"medium"}).format(new Date());
    const hour=new Date().getHours();
    const greeting=hour<12?(language==="hi"?"सुप्रभात":"Good morning"):hour<17?(language==="hi"?"नमस्कार":"Good afternoon"):(language==="hi"?"शुभ संध्या":"Good evening");
    const heading=$("#pageTitle"); if(heading) heading.textContent=greeting+", Gangaram."; 
    const eyebrow=$("#dashboardEyebrow"); if(eyebrow) eyebrow.textContent=(language==="hi"?"आपका व्यवसाय · एक नज़र में":"YOUR BUSINESS · AT A GLANCE");
  }
  async function addCustomer(form){
    const data=new FormData(form); const name=String(data.get("name")||"").trim();
    if(!name){showToast(t("customerRequired"));return;}
    const customer={name,company:String(data.get("company")||"").trim(),email:String(data.get("email")||"").trim()};
    try {
      if(remoteMode){
        const root=`/api/v1/organizations/${encodeURIComponent(organizationId())}`;
        const result=await api(root+"/customers",{method:"POST",body:JSON.stringify(customer)});
        state.customers.unshift({id:result.customer.id,...customer});
      } else state.customers.unshift({id:crypto.randomUUID(),...customer});
      persist();form.reset();$("#customerDialog").close();render();showToast(remoteMode?"Customer saved to workspace.":t("savedCustomer"));
    } catch(error){showToast(error.message);}
  }
  async function addTask(form){
    const data=new FormData(form);const title=String(data.get("title")||"").trim();
    if(!title){showToast(t("taskRequired"));return;}
    const due=String(data.get("due")||"");
    try {
      if(remoteMode){
        const root=`/api/v1/organizations/${encodeURIComponent(organizationId())}`;
        const result=await api(root+"/tasks",{method:"POST",body:JSON.stringify({title,dueDate:due||null})});
        state.tasks.unshift({id:result.task.id,title,due,done:false});
      } else state.tasks.unshift({id:crypto.randomUUID(),title,due,done:false});
      persist();form.reset();$("#taskDialog").close();render();showToast(remoteMode?"Task saved to workspace.":t("savedTask"));
    } catch(error){showToast(error.message);}
  }
  async function addProject(form){
    const data=new FormData(form); const name=String(data.get("name")||"").trim();
    if(!name){showToast("Please enter a project name.");return;}
    const project={name,description:String(data.get("description")||"").trim(),status:"active",startDate:String(data.get("startDate")||"")||null,dueDate:String(data.get("dueDate")||"")||null};
    try{
      if(remoteMode){const root="/api/v1/organizations/"+encodeURIComponent(organizationId());const result=await api(root+"/projects",{method:"POST",body:JSON.stringify(project)});state.projects.unshift({id:result.project.id,name:result.project.name,description:result.project.description,status:result.project.status,due:result.project.due_date||""});}
      else state.projects.unshift({id:crypto.randomUUID(),name,description:project.description,status:"active",due:project.dueDate||""});
      persist();form.reset();$("#projectDialog").close();renderProjects();showToast(remoteMode?"Project saved to workspace.":"Project saved in this browser.");
    }catch(error){showToast(error.message);}
  }
  async function updateProjectStatus(id,status){
    const project=state.projects.find(item=>item.id===id);if(!project)return;const previous=project.status;project.status=status;
    try{if(remoteMode){const root="/api/v1/organizations/"+encodeURIComponent(organizationId());await api(root+"/projects/"+encodeURIComponent(id),{method:"PATCH",body:JSON.stringify({status})});}persist();renderProjects();showToast("Project status updated.");}
    catch(error){project.status=previous;renderProjects();showToast(error.message);}
  }
  document.addEventListener("change",event=>{const select=event.target.closest("[data-project-status]");if(select)updateProjectStatus(select.dataset.projectStatus,select.value);});
  document.addEventListener("click",event=>{
    const nav=event.target.closest("[data-view]");if(nav)navigate(nav.dataset.view);
    const invite=event.target.closest("[data-invite-customer]");if(invite)inviteCustomer(invite.dataset.inviteCustomer,invite);
    const go=event.target.closest("[data-go]");if(go)navigate(go.dataset.go);
    const close=event.target.closest("[data-close]");if(close)$("#"+close.dataset.close).close();
    const check=event.target.closest("[data-task-id]");
    if(check){const task=state.tasks.find(x=>x.id===check.dataset.taskId);if(task){task.done=check.checked;if(remoteMode){const root=`/api/v1/organizations/${encodeURIComponent(organizationId())}`;api(root+`/tasks/${encodeURIComponent(task.id)}`,{method:"PATCH",body:JSON.stringify({status:task.done?"done":"open"})}).catch(error=>showToast(error.message));}persist();render();showToast(task.done?t("taskDone"):t("taskReopened"));}}
  });
  $("#languageButton").addEventListener("click",()=>{language=language==="en"?"hi":"en";localStorage.setItem("businessos.language",language);applyLanguage();showToast(t("languageChanged"));});
  $("#addCustomerButton").addEventListener("click",()=>$("#customerDialog").showModal());
  $("#addTaskButton").addEventListener("click",()=>$("#taskDialog").showModal());
  $("#addProjectButton").addEventListener("click",()=>$("#projectDialog").showModal());
  $("[data-resource-add]").forEach(button=>button.addEventListener("click",()=>openResourceForm(button.dataset.resourceAdd)));
  $("#customerForm").addEventListener("submit",event=>{event.preventDefault();addCustomer(event.currentTarget);});
  $("#taskForm").addEventListener("submit",event=>{event.preventDefault();addTask(event.currentTarget);});
  $("#projectForm").addEventListener("submit",event=>{event.preventDefault();addProject(event.currentTarget);});
  $("#customerSearch").addEventListener("input",renderCustomers);
  $("#staffInviteForm")?.addEventListener("submit",event=>{event.preventDefault();inviteStaff(event.currentTarget);});

  const experienceDomains = [
    ["Platform & identity","Accounts, organizations, branches, teams, roles, permissions and audit","Foundation"],
    ["CRM & sales","Leads, contacts, accounts, pipelines, activities, quotes and orders","API foundation"],
    ["Projects & delivery","Projects, milestones, tasks, assignments, comments and files","API foundation"],
    ["Finance & billing","Invoices, payments, expenses, subscriptions, taxes and reconciliation","API foundation"],
    ["Commerce & inventory","Catalogues, products, stock, vendors, fulfillment and returns","API foundation"],
    ["Customer experience","Customer portal, service requests, feedback and communication","Planned"],
    ["People & HR","Staff lifecycle, attendance, onboarding, payroll and performance","API foundation"],
    ["Support & success","Tickets, SLA, knowledge base, help center and retention","API foundation"],
    ["Website & digital studio","Visual site builder, pages, forms, assets, SEO and publishing","Planned"],
    ["Domains & hosting","Domain connect, DNS, SSL, hosting, deployments and rollback","Planned"],
    ["Marketing & growth","Campaigns, social calendar, lead capture, referrals and offers","API foundation"],
    ["Analytics & intelligence","Dashboards, funnels, attribution, reports and exports","API foundation"],
    ["AI platform","Provider-neutral AI, local models, assistants and guarded tools","Planned"],
    ["Automation engine","Triggers, schedules, approvals, retries and run history","Planned"],
    ["Academy & learning","Courses, lessons, quizzes, SOPs and certifications","Planned"],
    ["Experience Center","Discovery, design previews, comparisons and impact labs","Interactive preview"],
    ["Motion & design system","Design tokens, components, motion presets and accessibility","Planned"],
    ["Enterprise governance","Policies, audit exports, retention, legal hold and SSO","Planned"],
    ["Developer platform","API keys, webhooks, SDKs, OpenAPI and sandbox","Planned"],
    ["Infrastructure & security","Backups, restore, observability, incident and security controls","Planned"]
  ];
  const experienceLabs = [
    ["Discover","Industry, category, business goals and opportunities"],
    ["Experience","Owner, admin, staff, customer and public journeys"],
    ["Design","Layouts, components, spacing and visual systems"],
    ["Feature","Modules, workflows, roles and integrations"],
    ["Impact","KPIs, outcomes, adoption and business value"],
    ["Compare","Compare industries, designs, plans and experiences"],
    ["Quality","Accessibility, responsiveness and usability checks"],
    ["Project","Scope, delivery phases and implementation map"],
    ["Motion","Transitions, feedback, animation and reduced motion"],
    ["Opportunity","Gaps, recommendations and next-best capabilities"]
  ];
  function renderExperience(){
    $("#ecosystemGrid").innerHTML=experienceDomains.map(([name,desc,status])=>`<article class="ecosystem-card"><span class="ecosystem-status">${status}</span><h3>${name}</h3><p>${desc}</p></article>`).join("");
    $("#experienceLabs").innerHTML=experienceLabs.map(([name,desc],i)=>`<article class="lab-card"><span>0${i+1}</span><h3>${name}</h3><p>${desc}</p></article>`).join("");
  }
  function updateExperience(){
    const industry=$("#expIndustry").value,audience=$("#expAudience").value,device=$("#expDevice").value,style=$("#expStyle").value;
    const preview=$("#experiencePreview");preview.dataset.device=device;preview.dataset.style=style;
    $("#expPreviewLabel").textContent=audience+" · "+device[0].toUpperCase()+device.slice(1);
    const titles={"Owner dashboard":"Good morning, Gangaram.","Admin workspace":"Your organisation, in control.","Staff workspace":"Your work for today.","Customer portal":"Welcome back.","Public website":"A better way to run your business.","Industry dashboard":industry+" at a glance."};
    $("#previewHeading").textContent=titles[audience]||"Your business, in one clear view.";
    preview.dataset.industry=industry;
  }
  ["expIndustry","expAudience","expDevice","expStyle","expLanguage"].forEach(id=>$("#"+id).addEventListener("change",updateExperience));
  $("[data-exp-color]").forEach(button=>button.addEventListener("click",()=>{$("[data-exp-color]").forEach(x=>x.classList.toggle("selected",x===button));$("#experiencePreview").dataset.color=button.dataset.expColor;}));
  $("#expReset").addEventListener("click",()=>{$("#expIndustry").selectedIndex=0;$("#expAudience").selectedIndex=0;$("#expDevice").value="desktop";$("#expStyle").value="editorial";$("#expLanguage").selectedIndex=0;$("[data-exp-color]").forEach(x=>x.classList.toggle("selected",x.dataset.expColor==="forest"));$("#experiencePreview").dataset.color="forest";updateExperience();});
  renderExperience();updateExperience();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js").catch(() => {
        // The app remains usable online if offline support cannot be registered.
      });
    });
  }
  window.addEventListener("businessos:authenticated", async () => {
    try { await loadRemoteData(); showToast("Live workspace data connected."); }
    catch(error) { showToast("Could not load workspace data: "+error.message); }
  });
  applyLanguage();
})();