/* Keep the original IDs and metadata for dated records and saved links. */
window.ARCHIVED_UPPER = [
  {
    id: 'chair-curl', name: '坐姿哑铃弯举', area: '肱二头肌', sets: 1, reps: 8, unit: '次',
    steps: ['坐稳，双脚平放。双手各握一只轻哑铃，手臂垂在身体两旁，手心朝前。', '上臂贴近身侧，弯曲双肘，把哑铃带向肩前，再慢慢放下。双手一起完成一次起落，记 1 次。'],
    note: '用能平稳放下的重量，肘部留一点余量，身体保持安静。',
    image: 'assets/chair/curl.svg',
    video: 'https://www.youtube.com/watch?v=Q7waGOXmo8I',
    source: 'https://www.muscleandstrength.com/exercises/seated-dumbbell-curl.html'
  },
  {
    id: 'chair-lateral', name: '坐姿哑铃侧平举', area: '肩部', sets: 1, reps: 6, unit: '次',
    steps: ['双脚踩稳，双手各握一只轻哑铃垂于身侧。肩膀放松，手肘微弯。', '从身体两侧稍向前举起双臂，在舒适范围内抬起，最高到肩高，然后缓慢放回。'],
    note: '可以先空手熟悉动作。肩膀保持放松，避免耸肩借力。',
    image: 'assets/chair/lateral.svg',
    video: 'https://www.youtube.com/watch?v=hLywycxAtOo',
    source: 'https://www.muscleandstrength.com/exercises/seated-dumbbell-lateral-raise.html'
  },
  {
    id: 'chair-press', name: '坐姿哑铃推举', area: '肩部 · 肱三头肌', sets: 1, reps: 6, unit: '次',
    steps: ['坐在有稳固靠背的椅子上，双脚平放。将轻哑铃举至肩旁，手腕位于肘部上方。', '呼气，将哑铃平稳推向头顶。保持腰背自然，缓缓放回肩旁。'],
    note: '可以先试空手。若必须挺腰或用脚蹬地才能推起，请减轻重量或缩小幅度。',
    image: 'assets/chair/press.svg',
    video: 'https://www.youtube.com/watch?v=rO_iEImwHyo',
    source: 'https://www.strengthlog.com/seated-dumbbell-shoulder-press/'
  }
];

window.ARCHIVED_CORE = [
  {
    id: 'chair-pelvis', name: '坐姿骨盆前后倾', area: '腰腹 · 骨盆控制', sets: 1, reps: 6, unit: '次',
    steps: ['坐在椅面前半部，双脚平放，双手轻搭大腿。先找到舒服的直立坐姿。', '轻轻向后滚动骨盆，让尾骨向前收、下背微圆。再向前滚回，让腰背恢复自然弧度。来回一次记 1 次。'],
    note: '动作小而慢，肩膀放松，保持自然呼吸。',
    image: 'assets/chair/pelvis.svg',
    video: 'https://www.youtube.com/watch?v=R2eqc8cPTXQ',
    source: 'https://www.southtees.nhs.uk/resources/pelvic-tilt-in-sitting/'
  },
  {
    id: 'chair-glutes', name: '坐姿臀肌收缩', area: '臀部', sets: 1, reps: 6, unit: '次', hold: 5,
    steps: ['坐稳，双脚平放，与髋同宽。让臀部均匀接触椅面。', '轻轻夹紧两侧臀部，保持 5 秒，照常呼吸，然后完全放松。收紧和放松算 1 次。'],
    note: '臀部保持接触椅面，双脚放松，避免用腿蹬地。',
    image: 'assets/chair/glutes.svg',
    video: 'https://www.youtube.com/watch?v=zWkW6OAwr2k',
    source: 'https://www.uhsussex.nhs.uk/resources/chair-exercises/'
  },
  {
    id: 'chair-march', name: '坐姿交替抬膝', area: '髋部 · 大腿', sets: 1, reps: 5, unit: '次/侧',
    steps: ['坐直，双脚平放，双手扶住椅面两侧。', '保持膝盖弯曲，将一只脚轻轻抬离地面，再缓慢放回。左右交替，两边各记次数。'],
    note: '从很小的幅度开始，坐骨均匀受力。若引起原有膝痛，停止这个动作。',
    image: 'assets/chair/march.svg',
    video: 'https://www.youtube.com/watch?v=mBP88KiLTKw',
    source: 'https://www.uhsussex.nhs.uk/resources/chair-exercises/'
  },
  {
    id: 'chair-heels', name: '坐姿提踵', area: '小腿 · 踝部', sets: 1, reps: 8, unit: '次',
    steps: ['坐稳，双脚平放，与髋同宽。膝盖朝向脚尖。', '双脚前脚掌保持贴地，抬起两侧脚跟，再慢慢落地。双脚一起完成一次起落，记 1 次。'],
    note: '保持坐姿，腿上无需额外加重。若诱发膝后方疼痛，请停止。',
    image: 'assets/chair/heels.svg',
    video: 'https://www.youtube.com/watch?v=M5j_CfIobHE',
    source: 'https://www.uhsussex.nhs.uk/resources/chair-exercises/'
  }
];

// Demonstration drawings follow the five named exercises in 张教练运动健身's
// dumbbell video and the four exercises in 宁泽涛健康分享's chair video.
function videoExercise(id, name, area, unit, steps, note) {
  const asset = 'assets/routines/' + id;
  return {id, name, area, unit, steps, note, image: asset + '.svg', video: asset + '.mp4'};
}

window.UPPER = [
  videoExercise('standing-shoulder-rotation', '站姿哑铃肩外旋', '肩部', '次', [
    '站稳，双手各握一只哑铃，掌心向上。上臂贴近身侧，屈肘约 90 度，前臂朝前。',
    '保持肘的位置，将两前臂同时向两侧打开，再收回朝前。一次打开、收回记 1 次。'
  ], '手腕与前臂成一直线，身体保持朝前。'),
  videoExercise('standing-goalpost', '哑铃招财猫', '肩部', '次', [
    '站立，将两侧上臂抬到接近肩高，屈肘约 90 度，前臂朝前。',
    '保持上臂的位置，让前臂向上转起，哑铃来到双肘上方；再缓慢转回朝前。双臂一起往返记 1 次。'
  ], '让双肩放松，用能控制往返的重量和幅度。'),
  videoExercise('standing-lateral-raise', '站姿哑铃侧平举', '肩部', '次', [
    '站稳，双手各握一只哑铃，手臂垂在大腿两侧，肘部微弯。',
    '双臂从身体两侧展开，抬至接近肩高，再慢慢放回。双臂一起起落记 1 次。'
  ], '躯干保持稳定，避免耸肩或甩动哑铃。'),
  videoExercise('standing-overhead-extension', '哑铃颈后臂屈伸', '上臂后侧', '次', [
    '站稳，双手各握一只哑铃，举到头顶上方，双手靠近。',
    '上臂朝上，屈肘让哑铃缓缓落向头后，再伸肘举回头顶。一次屈伸记 1 次。'
  ], '留出哑铃与头部的距离，在能控制的深度折返。'),
  videoExercise('dumbbell-thruster', '哑铃火箭推举', '臀腿 · 肩臂', '次', [
    '双脚分开站稳，屈肘将两只哑铃放在肩前，屈髋屈膝下蹲。',
    '脚掌踩稳，起身站直，顺势把哑铃推过头顶。',
    '把哑铃收回肩前，再开始下一次。一次下蹲接一次推举记 1 次。'
  ], '这个动作包含负重下蹲，蹲到能平稳站起的深度；若引起膝痛就停下。')
];

window.CORE = [
  videoExercise('seated-double-knee-lift', '坐姿双腿抬膝', '腰腹 · 髋部', '次', [
    '坐稳，双手轻放腹部，双腿并拢，膝盖微屈，双脚在身前。',
    '同时屈髋屈膝，把两膝向腹部收近，再将两脚一起缓缓送回前下方。一收一放记 1 次。'
  ], '保持坐骨接触椅面，控制放腿的速度。'),
  videoExercise('seated-knee-press', '坐姿提膝下压', '腹部 · 髋部', '次/侧', [
    '坐直，双腿自然分开，双手在头顶上方靠拢。',
    '抬起一侧膝盖，同时将双手向该侧膝盖上方下压。放下脚，双手举回头顶，再换侧。',
    '左右分别计数。两侧各完成 5 次时，该组填 5。'
  ], '手臂向膝盖靠近，避免用手推压膝关节。'),
  videoExercise('seated-cross-crunch', '坐姿对角碰膝', '侧腹 · 髋部', '次/侧', [
    '坐直，双手轻放在头两侧，双肘自然打开。',
    '抬起右膝，转动上身，让左肘向右膝靠近。回到正中，再换右肘靠近左膝。',
    '左右分别计数。两侧各完成 5 次时，该组填 5。'
  ], '双手轻放，避免拉头颈。肘与膝靠近即可。'),
  videoExercise('seated-open-tuck', '坐姿开合收腹', '腰腹 · 髋部', '次', [
    '坐稳，双手轻放腹部，双腿并拢，屈膝抬起。',
    '双脚并拢向前下方送出，再将双腿向两侧打开、合回。',
    '双腿并拢后，屈膝收回腹前。一次伸腿、开合、收膝记 1 次。'
  ], '腿打开的幅度以能坐稳为准，收腿时保持平顺。')
];

// Re-drawn from the three seated stretches in 颈脖然's demonstration.
// The clip does not prescribe a hold time. Log actual seconds for each set.
window.STRETCH = [
  videoExercise('seated-scapula-stretch', '侧向肩胛拉伸', '肩胛周围', '秒/侧', [
    '坐稳，双脚分开踩地。双臂向前伸，右手轻握左手。',
    '右手带着左手向右膝外侧斜下方移动。左臂伸长，上身缓缓向左侧倾，感受左肩胛附近的牵拉。',
    '保持片刻，慢慢坐直，松手后换侧。每组填写单侧保持的秒数。'
  ], '臀部保持贴住椅面，避免用力扳手腕或突然下压。'),
  videoExercise('seated-neck-stretch', '双侧肩颈拉伸', '肩颈两侧', '秒', [
    '坐直，双脚分开踩稳，双手从两侧叉在腰后，肘部向外打开。',
    '从髋部慢慢前倾，让两肘抵在大腿内侧。头颈自然放松，双腿轻轻向内夹住手肘。',
    '保持自然呼吸。先放松双腿，再缓缓坐直，记录这次保持的秒数。'
  ], '轻轻夹住即可，避免用力低头。肩颈或膝盖不舒服时停下。'),
  videoExercise('seated-hand-foot-stretch', '上下肢对抗拉伸', '背部', '秒/侧', [
    '坐稳，右脚踩地，右手扶住椅面。把左脚踝搭在右大腿上，左手托住左脚底。',
    '上身稍向前倾，左脚向前轻蹬，左手与脚底相抵，手臂随腿向前伸。',
    '缓缓屈膝收回，放下脚后换侧。每组填写单侧保持的秒数。'
  ], '膝盖保留弯曲，手脚轻轻相抵。够不到脚底或膝盖不适时跳过这个动作。')
];
