(() => {
  const nhs = "https://www.kingstonandrichmond.nhs.uk/services/service-search-z/physiotherapy-msk-richmond";
  const youtube = (id) => "https://www.youtube.com/watch?v=" + id;

  window.KNEE = [
    {
      id: "quad-set", name: "股四头肌等长收缩", area: "大腿前侧", stage: 2,
      sets: 2, reps: 10, unit: "次", hold: 5,
      steps: ["仰卧伸直练习腿，可在膝下垫一条小毛巾。", "收紧大腿前侧，让膝后轻压毛巾，保持 5 秒，再放松。"],
      note: "保持呼吸，腿留在垫面上。每次收紧、保持、放松算 1 次。",
      video: youtube("26hnV630E3Q"), source: nhs,
    },
    {
      id: "straight-leg-raise", name: "直腿抬高", area: "大腿前侧 · 髋部", stage: 2,
      sets: 2, reps: 10, unit: "次",
      steps: ["仰卧，一侧屈膝，脚掌踩稳，另一条腿伸直。", "收紧伸直腿的大腿前侧，保持膝直，抬离垫面约 15 厘米，再缓慢放下。"],
      note: "抬腿时腰背保持稳定。若膝盖无法保持伸直，先请康复师调整动作。",
      video: youtube("cohSTgZKJjs"), source: nhs,
    },
    {
      id: "side-hip-abduction", name: "侧卧髋外展", area: "臀部外侧", stage: 2,
      sets: 2, reps: 12, unit: "次",
      steps: ["侧卧，头枕在手臂或枕头上，双髋上下对齐，上方腿伸直。", "脚尖朝身体正前方，缓慢抬起上方腿，再平稳放回。"],
      note: "把骨盆稳住。若需要向后翻身才能继续抬腿，就减小幅度。",
      video: youtube("9f7KVxlNe7A"), source: nhs,
    },
    {
      id: "heel-raise", name: "扶墙提踵", area: "小腿后侧", stage: 2,
      sets: 2, reps: 12, unit: "次",
      steps: ["面对墙面站好，双手轻扶墙，双脚平行，与髋同宽。", "双脚前掌均匀踩地，缓慢抬起双侧脚跟，再慢慢落地。"],
      note: "观看双脚提踵部分，保持左右受力均匀。",
      video: youtube("Ud_VaRFGRsY"), source: nhs,
    },
    {
      id: "box-squat", name: "箱式深蹲", area: "臀部 · 大腿", stage: 3,
      sets: 3, reps: 10, unit: "次",
      steps: ["站在稳固的高椅或训练箱前，背对座面，双脚约与髋同宽。", "臀部向后，缓慢屈髋屈膝，轻触座面后用双腿站起。"],
      note: "评估允许后从较高座面和较浅幅度开始。双脚全程踩实。",
      video: youtube("5Wd4S29E-yE"), source: youtube("5Wd4S29E-yE"),
    },
    {
      id: "step-up", name: "台阶上步", area: "大腿 · 单腿支撑", stage: 3,
      sets: 3, reps: 8, unit: "次/侧",
      steps: ["面向稳固的低台阶，靠近扶手。先将一只脚的整个脚掌放在台阶上。", "用台阶上的腿发力站起，将另一脚带上台阶，再用控制好的速度下台阶。"],
      note: "参考范围为每侧 8–10 次，记录栏按每侧填写。",
      video: youtube("wOoGczWEUoE"), source: nhs,
    },
    {
      id: "single-leg-hinge", name: "单腿髋铰链", area: "臀部 · 髋部稳定", stage: 3,
      sets: 2, reps: 8, unit: "次/侧",
      steps: ["徒手站立，将重心移到一条腿，支撑膝微弯，靠近固定支撑物。", "从髋部折叠，上身向前的同时另一条腿向后伸，骨盆保持端正。用臀部力量回到站姿。"],
      note: "先做能稳住的小幅度。仅在评估允许、后外侧无痛时练习。",
      video: youtube("i75JkVNBTJw"), source: youtube("i75JkVNBTJw"),
    },
    {
      id: "band-side-step", name: "弹力带侧向行走", area: "臀中肌 · 髋部控制", stage: 3,
      sets: 2, reps: 10, unit: "步/方向",
      steps: ["将环形弹力带套在双侧小腿下段，脚尖向前，膝髋微屈。", "一脚向侧方迈一小步，另一脚随后跟进，保持弹力带有张力。换方向返回。"],
      note: "每个方向各 10 步。上身保持平稳，膝盖与脚尖同向。",
      video: youtube("M5uxEQH5BUM"), source: youtube("M5uxEQH5BUM"),
    },
    {
      id: "single-leg-balance", name: "单腿平衡", area: "平衡 · 单腿支撑", stage: 3,
      sets: 3, reps: 30, unit: "秒",
      steps: ["靠近墙面或牢固台面站稳，必要时用手指轻扶。", "重心移到支撑腿，轻轻抬起另一只脚，骨盆保持水平，稳住后缓慢放下。"],
      note: "看视频中的单腿站立部分。按实际稳住的秒数记录，避免转体。",
      video: youtube("qcYMv5dDr44"), source: nhs,
    },
  ].map((move) => ({ ...move, image: "assets/knee/" + move.id + ".svg" }));
})();
