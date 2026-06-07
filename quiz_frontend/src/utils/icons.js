export const GAME_ICONS = [
  '🎮', '🕹️', '🎲', '🧩', '🚀', '🛸', '🛰️', '🤖', '👾', '💻', 
  '🖥️', '📱', '⌨️', '🖱️', '💾', '💿', '📡', '🔍', '💡', '⚡', 
  '🔥', '💥', '✨', '🌟', '⭐', '🏆', '🥇', '🏅', '🎖️', '👑', 
  '⚔️', '🛡️', '🔑', '🗝️', '🧪', '🧬', '🔬', '🔭', '📡', '📚', 
  '📝', '📊', '📈', '🗺️', '🧭', '🎯', '🔮', '🧿', '💎', '🎨', 
  '🎬', '🎤', '🎧', '🎸', '🎹', '🥁', '📢', '🔔', '🔋', '🔌', 
  '⚙️', '🛠️', '🔧', '🧱', '🎈'
];

// Fungsi untuk mengambil sejumlah N ikon acak yang unik (tidak kembar)
export const getRandomIcons = (count) => {
  const shuffled = [...GAME_ICONS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
};