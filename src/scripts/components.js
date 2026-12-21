// ========== コンポーネント機能 ==========
import { getElements, addEventListeners } from './utils.js';
import { getSkillDetails } from './skillsData.js';
import { initializeProjectModal } from './projectModal.js';
import i18n from './i18n.js';

// ========== 入力フォーカス効果 ==========

/**
 * 入力フィールドのフォーカス効果を初期化
 * GitHub Pagesではフォーム送信機能は使用不可のため、
 * 視覚的なフィードバックのみ提供
 */
export function initializeFormHandling() {
  setupInputFocusEffects();
}

/**
 * 入力フィールドのフォーカス効果をセットアップ
 */
function setupInputFocusEffects() {
  const inputs = getElements('.form-input');

  inputs.forEach(input => {
    input.addEventListener('focus', function() {
      this.parentElement.classList.add('focused');
    });

    input.addEventListener('blur', function() {
      if (this.value === '') {
        this.parentElement.classList.remove('focused');
      }
    });
  });
}

// ========== スキルフィルター機能 ==========

/**
 * スキルフィルター機能を初期化
 * イベントデリゲーションを使用して動的に生成されたセクションにも対応
 */
export function initializeSkillsFilter() {
  const filterContainer = document.querySelector('.skills-filter');
  const skillsContainer = document.querySelector('.skills-grid-container');

  if (!filterContainer || !skillsContainer) return;

  // イベントデリゲーション: .skills-filterにイベントを設定
  filterContainer.addEventListener('click', function(e) {
    const filterBtn = e.target.closest('.filter-btn');
    if (!filterBtn) return;

    const category = filterBtn.getAttribute('data-category');
    const allFilterBtns = filterContainer.querySelectorAll('.filter-btn');
    
    updateActiveFilter(allFilterBtns, filterBtn);
    filterSkillCategoriesDynamic(skillsContainer, category);
  });
}

/**
 * アクティブなフィルターボタンを更新
 * @param {NodeList} filterBtns - フィルターボタンのリスト
 * @param {HTMLElement} activeBtn - アクティブにするボタン
 */
function updateActiveFilter(filterBtns, activeBtn) {
  filterBtns.forEach(btn => btn.classList.remove('active'));
  activeBtn.classList.add('active');
}

/**
 * スキルカテゴリを動的にフィルタリング
 * @param {HTMLElement} container - スキルコンテナ
 * @param {string} category - フィルターカテゴリ
 */
function filterSkillCategoriesDynamic(container, category) {
  const categorySections = container.querySelectorAll('.skill-category-section');
  
  if (category === 'all') {
    showAllCategories(categorySections);
  } else {
    showSpecificCategory(categorySections, category);
  }
}

/**
 * すべてのカテゴリを表示
 * @param {NodeList} categorySections - カテゴリセクションのリスト
 */
function showAllCategories(categorySections) {
  categorySections.forEach((section, index) => {
    section.classList.remove('hidden', 'fade-out');
    section.style.position = '';
    section.style.width = '';
    section.style.pointerEvents = '';
    section.classList.add('fade-in');
    
    // カテゴリごとにディレイを設定
    section.style.animationDelay = `${index * 0.1}s`;
    
    // カテゴリ内のスキルカードにstaggered animationを適用
    applyStaggeredAnimation(section);
  });
}

/**
 * 特定のカテゴリを表示
 * @param {NodeList} categorySections - カテゴリセクションのリスト
 * @param {string} category - 表示するカテゴリ
 */
function showSpecificCategory(categorySections, category) {
  categorySections.forEach(section => {
    const sectionCategory = section.getAttribute('data-category');
    
    if (sectionCategory === category) {
      // 表示するセクションは即座にhiddenを解除
      section.classList.remove('hidden', 'fade-out');
      section.style.position = '';
      section.style.width = '';
      section.style.pointerEvents = '';
      section.classList.add('fade-in');
      section.style.animationDelay = '0s';
      
      // スキルカードにstaggered animationを適用
      applyStaggeredAnimation(section);
    } else {
      // 非表示にするセクションは即座にhiddenにして、フェードアウトアニメーションはスキップ
      section.classList.remove('fade-in', 'fade-out');
      section.classList.add('hidden');
      section.style.animationDelay = '0s';
    }
  });
}

/**
 * スキルカードにstaggered animationを適用
 * @param {HTMLElement} section - カテゴリセクション
 */
function applyStaggeredAnimation(section) {
  const cards = section.querySelectorAll('.skill-card');
  cards.forEach((card, index) => {
    // 既存のアニメーションをリセット
    card.style.animation = 'none';
    // リフローを強制してアニメーションを再適用
    card.offsetHeight;
    card.style.animation = `cardFadeIn 0.5s cubic-bezier(0.4, 0, 0.2, 1) ${index * 0.05}s backwards`;
  });
}

// ========== スキル詳細モーダル ==========

/**
 * スキル詳細モーダル機能を初期化
 * イベントデリゲーションを使用して動的に生成されたカードにも対応
 */
export function initializeSkillModal() {
  // モーダルHTML要素を作成
  createModalElement();

  // イベントデリゲーション: .skills-grid-containerにイベントを設定
  const skillsContainer = document.querySelector('.skills-grid-container');
  if (!skillsContainer) return;

  skillsContainer.addEventListener('click', async function(e) {
    // .skill-cardまたはその子要素がクリックされた場合
    const skillCard = e.target.closest('.skill-card');
    if (!skillCard) return;

    e.preventDefault();
    const techId = skillCard.getAttribute('data-tech');
    const skillDetails = await getSkillDetails();
    if (techId && skillDetails[techId]) {
      openSkillModal(techId);
    }
  });

  // モーダル外クリックで閉じる
  setupModalCloseEvents();
}

/**
 * モーダルHTML要素を作成
 */
function createModalElement() {
  const modalHTML = `
    <div id="skill-modal" class="skill-modal">
      <div class="skill-modal-overlay"></div>
      <div class="skill-modal-content">
        <button class="skill-modal-close" aria-label="閉じる">
          <i class="fas fa-times"></i>
        </button>
        <div class="skill-modal-header">
          <div class="skill-modal-icon">
            <img src="" alt="" id="modal-skill-icon">
          </div>
          <div class="skill-modal-title-section">
            <h3 id="modal-skill-name"></h3>
            <div class="skill-modal-meta">
              <span class="skill-level" id="modal-skill-level"></span>
              <span class="skill-frequency" id="modal-skill-frequency">
                <i class="fas fa-calendar-alt"></i>
                <span id="modal-frequency-text"></span>
              </span>
            </div>
          </div>
        </div>
        <div class="skill-modal-body">
          <div class="skill-detail-section">
            <h4><i class="fas fa-briefcase"></i> <span data-i18n="skills.usage">用途</span></h4>
            <p id="modal-skill-usage"></p>
          </div>
          <div class="skill-detail-section">
            <h4><i class="fas fa-clock"></i> <span data-i18n="skills.experience">経験</span></h4>
            <p id="modal-skill-experience"></p>
          </div>
          <div class="skill-detail-section">
            <h4><i class="fas fa-comment"></i> <span data-i18n="skills.comment">コメント</span></h4>
            <p id="modal-skill-comment"></p>
          </div>
          <div class="skill-detail-section skill-links-section">
            <h4><i class="fas fa-link"></i> <span data-i18n="skills.links">関連リンク</span></h4>
            <div class="skill-modal-links" id="modal-skill-links"></div>
          </div>
        </div>
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', modalHTML);
}

/**
 * モーダルを開く
 * @param {string} techId - 技術ID
 */
async function openSkillModal(techId) {
  const skillDetails = await getSkillDetails();
  const skill = skillDetails[techId];
  const modal = document.getElementById('skill-modal');
  
  if (!modal || !skill) return;

  // データを設定
  const modalIcon = document.querySelector('.skill-modal-icon');
  if (modalIcon) {
    modalIcon.setAttribute('data-tech', techId);
  }
  document.getElementById('modal-skill-icon').src = `./src/assets/skillstocks/${techId}.png`;
  document.getElementById('modal-skill-icon').alt = skill.name;
  document.getElementById('modal-skill-name').textContent = skill.name;
  document.getElementById('modal-skill-level').textContent = skill.level;
  document.getElementById('modal-skill-level').className = `skill-level level-${getLevelClass(skill.level)}`;
  document.getElementById('modal-frequency-text').textContent = skill.frequency;
  document.getElementById('modal-skill-usage').textContent = skill.usage;
  document.getElementById('modal-skill-experience').textContent = skill.experience;
  document.getElementById('modal-skill-comment').textContent = skill.comment;

  // リンクを設定
  const linksContainer = document.getElementById('modal-skill-links');
  const links = [];
  
  if (skill.links.official) {
    links.push(`
      <a href="${skill.links.official}" class="skill-modal-link" target="_blank" rel="noopener noreferrer">
        <i class="fas fa-book"></i>
        <span data-i18n="skills.officialSite">公式サイト</span>
      </a>
    `);
  }
  
  if (skill.links.github) {
    links.push(`
      <a href="${skill.links.github}" class="skill-modal-link" target="_blank" rel="noopener noreferrer">
        <i class="fab fa-github"></i>
        <span data-i18n="skills.github">GitHub</span>
      </a>
    `);
  }
  
  linksContainer.innerHTML = links.join('');

  // モーダルを表示
  modal.classList.add('active');
  document.body.classList.add('modal-open');
  
  // i18n適用
  i18n.updateUI();
}

/**
 * モーダルを閉じる
 */
function closeSkillModal() {
  const modal = document.getElementById('skill-modal');
  if (!modal) return;

  modal.classList.remove('active');
  document.body.classList.remove('modal-open');
}

/**
 * モーダル閉じるイベントを設定
 */
function setupModalCloseEvents() {
  const modal = document.getElementById('skill-modal');
  if (!modal) return;

  // 閉じるボタン
  const closeBtn = modal.querySelector('.skill-modal-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', closeSkillModal);
  }

  // オーバーレイクリック
  const overlay = modal.querySelector('.skill-modal-overlay');
  if (overlay) {
    overlay.addEventListener('click', closeSkillModal);
  }

  // Escキー
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeSkillModal();
    }
  });
}

/**
 * レベルに応じたクラス名を取得
 * @param {string} level - スキルレベル
 * @returns {string} クラス名
 */
function getLevelClass(level) {
  const levelMap = {
    '初級': 'beginner',
    '中級': 'intermediate',
    '上級': 'advanced',
    'エキスパート': 'expert',
    'Beginner': 'beginner',
    'Intermediate': 'intermediate',
    'Advanced': 'advanced',
    'Expert': 'expert'
  };
  return levelMap[level] || 'intermediate';
}

// ========== プロジェクトモーダル機能をエクスポート ==========
export { initializeProjectModal };
