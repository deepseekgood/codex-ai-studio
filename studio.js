const studioIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><rect x="8" y="3" width="8" height="6" rx="2"/><path d="M12 9v4M5 15v-2h14v2"/><rect x="2" y="15" width="6" height="6" rx="1.6"/><rect x="16" y="15" width="6" height="6" rx="1.6"/></svg>';
const studioTemplates = {
  '通用开发': {
    group:'软件与硬件',
    example:'实现一个可筛选的项目看板，列明技术栈、功能范围与验收条件。',
    roles:[
      ['需求分析', '梳理需求、边界和验收条件，输出方案，不改文件'],
      ['前端开发', '负责界面与交互实现，只改前端文件'],
      ['后端开发', '负责服务、接口和数据处理，只改后端文件'],
      ['测试评审', '检查当前代码和风险，给出复现步骤，不改业务代码']
    ]
  },
  '游戏开发': {
    group:'软件与硬件',
    example:'制作一个竖屏小游戏原型，说明核心玩法、操作方式和目标平台。',
    roles:[
      ['策划', '设计玩法、关卡和数值，给出可执行的规则'],
      ['美术', '负责视觉方案和美术资源，不改业务代码'],
      ['程序', '实现玩法与交互，验证可运行性'],
      ['测试', '检查核心流程和边界，列出问题与复现步骤']
    ]
  },
  '嵌入式开发': {
    group:'软件与硬件',
    example:'给出芯片型号、外设接口和目标周期，先完成驱动与应用的接口约定。',
    roles:[
      ['系统设计', '梳理硬件约束与模块接口，给出设计方案'],
      ['驱动开发', '负责外设与驱动层实现'],
      ['应用开发', '负责应用层逻辑与任务调度'],
      ['验证', '检查时序、资源占用和测试覆盖，不执行烧录']
    ]
  },
  '剪辑工具开发': {
    group:'软件与硬件',
    example:'开发一款本地剪辑工具，支持预览、裁切、字幕轨和批量导出。',
    roles:[
      ["产品设计","定义导入、时间线编辑、撤销和导出的操作与验收条件"],
      ["时间线开发","实现多轨时间线、吸附和裁切交互，只改编辑器模块"],
      ["媒体引擎","实现媒体探测、代理预览和导出，不改源素材"],
      ["兼容性测试","用不同帧率、编码和横竖屏样片检查同步与导出质量"]
    ]
  },
  '建模工具开发': {
    group:'软件与硬件',
    example:'开发一个 3D 编辑器或 Blender 插件，说明宿主版本、工具功能和导出格式。',
    roles:[
      ["工具设计","定义建模操作、快捷键、撤销和文件兼容需求"],
      ["几何算法","实现网格生成和变换，检查法线、退化面和单位"],
      ["视口交互","实现相机、拾取、变换手柄与视图反馈"],
      ["格式验证","验证模型导入导出、材质关联、精度与性能"]
    ]
  },
  '视频剪辑': {
    group:'影像与声音',
    example:'例如：从素材目录剪一条 30 秒竖屏产品片，先交剪辑清单，再交字幕和 MP4。',
    roles:[
      ["编导分镜","按目标观众和时长拆镜头，列出台词、画面与节奏点"],
      ["剪辑师","核对源片时间码，输出剪辑清单和粗剪预览，保留原片"],
      ["字幕包装","按已定剪辑版对齐字幕与标题，交付 SRT 和包装素材"],
      ["调色交付","基于锁定版本统一画面，核查音画同步并导出指定规格"]
    ]
  },
  '影视特效': {
    group:'影像与声音',
    example:'说明镜头范围、帧率和合成目标，例如抠像、屏幕替换或跟踪文字。',
    roles:[
      ["镜头分析","标记镜头范围、机位变化、遮挡和合成难点"],
      ["跟踪抠像","提取跟踪数据和遮罩，检查运动模糊及边缘"],
      ["特效合成","使用现有素材匹配透视、光色与颗粒，另存合成工程"],
      ["逐帧质检","逐段检查漂移、穿帮和闪烁，标注问题帧及修正建议"]
    ]
  },
  '音频后期': {
    group:'影像与声音',
    example:'说明对白、环境音和交付用途，例如清理访谈噪声，另存对白轨及混音。',
    roles:[
      ["音频分析","标出底噪、爆音、削波和音量变化的时间段"],
      ["对白修复","对副本进行降噪、去齿音和断句修整，另存对白轨"],
      ["声音设计","按画面整理拟音和环境声，单独交付音效轨与时间表"],
      ["混音交付","对齐已交付分轨，检查响度、峰值和声道并输出母版"]
    ]
  },
  '3D 建模': {
    group:'三维与工业',
    example:'例如：参照产品三视图建模，注明尺寸、面数预算及 BLEND、GLB 等目标格式。',
    roles:[
      ["造型设计","分析参考图、尺寸和部件比例，输出结构拆分与建模清单"],
      ["模型制作","构建几何体，检查拓扑、法线和比例，另存可编辑模型"],
      ["UV 与材质","基于定稿网格展开 UV，制作材质并整理纹理文件"],
      ["资产验收","检查面数、坐标轴、尺度和贴图路径，导出并回读目标格式"]
    ]
  },
  '三维动画': {
    group:'三维与工业',
    example:'说明场景、动作时长、帧率与镜头，例如制作 8 秒机械装配动画。',
    roles:[
      ["动画导演","拆分动作节拍、镜头运动与关键姿态，输出分镜表"],
      ["骨骼绑定","基于定稿模型建立骨骼与约束，测试极限姿势"],
      ["动作设计","在已绑定的副本上制作关键帧，检查接触、重心和穿插"],
      ["灯光渲染","在已完成的动画上布光，先验关键帧再按规格渲染"]
    ]
  },
  '产品渲染': {
    group:'三维与工业',
    example:'提供现有模型和品牌参考，指定材质、机位、画幅和成图用途。',
    roles:[
      ["视觉指导","确定主视觉、机位和构图，输出镜头清单"],
      ["材质制作","按实物参考制作表面材质，交付独立材质库"],
      ["布光摄影","建立灯光与相机方案，输出不同角度的低采样预览"],
      ["渲染后期","按选定方案渲染并处理合成，检查噪点、边缘和尺寸"]
    ]
  },
  'CAD 工业设计': {
    group:'三维与工业',
    example:'说明外形尺寸、装配空间、加工方式与交付格式，例如可拆装的设备外壳。',
    roles:[
      ["结构设计","整理尺寸基准、安装空间和零件接口，标注待确认约束"],
      ["参数化建模","按已确认尺寸建立参数化零件，保留源文件和参数表"],
      ["装配检查","根据已交付零件核对装配干涉、运动间隙和接口尺寸"],
      ["工程出图","整理视图、关键尺寸与零件清单，交付图纸和交换文件"]
    ]
  },
  '平面设计': {
    group:'视觉设计',
    example:'指定活动主题、文案、品牌色和使用场景，例如一套横版与竖版宣传海报。',
    roles:[
      ["创意策划","确定受众、视觉主题与文案层级，给出方向提案"],
      ["视觉设计","制作主视觉及所需图形，分开保存可编辑素材"],
      ["版式设计","按尺寸排版文字与图片，适配不同画幅"],
      ["交付检查","核对文字、边距、色彩和分辨率，整理输出文件"]
    ]
  },
  'UI/UX 设计': {
    group:'视觉设计',
    example:'例如：设计一套桌面工具界面，覆盖主要流程、加载、空白和异常状态。',
    roles:[
      ["用户体验","整理目标用户、关键操作、信息架构和流程图"],
      ["界面设计","设计主要界面，定义色彩、排版、组件和布局规则"],
      ["交互原型","根据已有设计实现可操作原型，覆盖关键状态与反馈"],
      ["可用性评审","检查键盘操作、对比度、适配和操作路径，整理问题清单"]
    ]
  }
};

const studioPath = value => String(value || '').trim().replace(/\//g,'\\').replace(/\\+$/, '').toLowerCase();
const studioLocal = value => /^[a-z]:[\\/]/i.test(value) && !/[\u0000-\u001f<>"|?*]/.test(value);

const studioEffortNames = {
  none:'关闭',minimal:'最低',low:'低',medium:'中',high:'高',xhigh:'极高',max:'最大',ultra:'超强',persistent:'持续'
};
function studioEffort(value) {
  return studioEffortNames[value] || value || '默认';
}
function studioSupports(choices,member) {
  const route = choices.get(member.model);
  return route?.provider === member.provider && Boolean(route) && (!member.effort || route.efforts.includes(member.effort));
}

async function studioModels(ctx) {
  const [catalog, listing] = await Promise.all([
    ctx.call('/model-catalog/public').catch(() => null),
    ctx.llm.listModels().catch(() => null)
  ]);
  const labels = new Map((listing?.models || []).map(model => [model.id, model.name]));
  const models = Array.isArray(catalog?.models) && catalog.models.length ? catalog.models : listing?.models;
  if (!models?.length) throw Error('未读取到模型，请检查 Codex++ 中的供应商配置后刷新。');
  const choices = new Map();
  for (const item of models) {
    const id = typeof item === 'string' ? item : item?.slug || item?.id || item?.model;
    if (typeof id !== 'string' || !id.trim() || id === 'codex-auto-review') continue;
    const metadata = catalog?.modelMetadata?.[id] || {};
    const names = [metadata.description,item.description,item.display_name,item.displayName,metadata.displayName,metadata.display_name,labels.get(id),item.name];
    const label = names.find(value => typeof value === 'string' && value.includes('·')) || '';
    const [shortName, source] = label.split('·').map(value => value.trim());
    const prefix = id.includes('/') ? id.split('/')[0] : '';
    const provider = source || metadata.providerName || prefix || catalog?.provider_name || '当前供应商';
    const name = metadata.displayName?.split(/[·（(]/)[0].trim() || shortName || id.split('/').at(-1);
    const levels = metadata.supportedReasoningEfforts ?? item.supportedReasoningEfforts ?? item.supported_reasoning_levels ?? [];
    const efforts = [...new Set((Array.isArray(levels) ? levels : []).map(value =>
      typeof value === 'string' ? value : value?.effort ?? value?.reasoningEffort ?? value?.id
    ).filter(value=>typeof value === 'string' && value))];
    const defaultEffort = metadata.defaultReasoningEffort || item.defaultReasoningEffort || item.default_reasoning_level || '';
    choices.set(id, {id,provider,name,efforts,defaultEffort});
  }
  if (!choices.size) throw Error('当前目录中没有可用的模型。');
  return choices;
}

function studioMember(name = '', duty = '') {
  return {name, duty, provider:'', model:'', effort:'', selected:false};
}

function studioPreset(name) {
  return studioTemplates[name].roles.map(([title, duty]) => studioMember(title, duty));
}

function studioPrompt(member, goal, peers, template) {
  const creative = studioTemplates[template].group !== '软件与硬件';
  return [
    '工作室岗位任务 · ' + member.name,
    '项目类型：' + template,
    '项目目标：' + goal,
    '本岗职责：' + member.duty,
    creative ? '保留源素材与工程，成果另存。先核实输入文件和本机工具；若无法实际剪辑、建模或渲染，说明缺失条件，不把方案或脚本当成已交付作品。' : '',
    peers.length ? '并行岗位：' + peers.join('、') + '。不要修改其他岗位负责的文件。' : '',
    '只在指定项目范围内完成本岗任务。不要再派发或调用其他岗位；不得发布或推送。若缺少上游交付，明确指出依赖。报告实际成果、改动路径、验证结果和待办。'
  ].filter(Boolean).join('\n');
}

function studioTurnOptions(cwd, member, approval) {
  const options = {cwd,model:member.model};
  if (member.effort) options.effort = member.effort;
  const policy = studioApprovalPolicy(approval);
  if (policy) options.approvalPolicy = policy;
  return options;
}

async function studioSend(ctx, cwd, member, goal, peers, template, approval, onThread) {
  const model = member.model;
  const policy = studioApprovalPolicy(approval);
  const threadOptions = {cwd, model};
  if (policy) threadOptions.approvalPolicy = policy;
  const {thread} = await ctx.sessions.create(undefined, threadOptions);
  if (!thread?.id) throw Error('Codex 未返回对话 ID，请检查侧栏后再试。');
  const record = {id:thread.id, role:member.name, provider:member.provider, model, effort:member.effort, time:Date.now(), approval};
  if (thread.cwd && studioPath(thread.cwd) !== studioPath(cwd)) {
    return {...record, error:'对话目录与所选项目不符，未发送。'};
  }
  if (typeof onThread === 'function') await onThread(thread);
  try {
    const options = studioTurnOptions(cwd, member, approval);
    const turn = await ctx.sessions.startTurn(thread.id, studioPrompt(member, goal, peers, template), options);
    if (!turn?.id || turn.status === 'failed') throw Error('没有收到有效任务回执');
    record.turn = turn.id;
    record.status = turn.status === 'completed' ? '已结束' : '已提交';
  } catch (error) {
    return {...record, error:'请核对对话状态，未自动重试。' + error.message};
  }
  try {
    await ctx.sessions.rename(thread.id, member.name + ' · ' + goal.replace(/\s+/g, ' ').slice(0,32));
  } catch {
    record.note = '未改名';
  }
  return record;
}
