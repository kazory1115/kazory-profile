<template>
  <div class="page-shell">
    <AsyncState v-if="isLoading" />
    <AsyncState v-else-if="error" is-error :message="error.message" @retry="reload" />

    <template v-else-if="homeData">
      <section class="home-hero" aria-labelledby="intro-heading">
        <p class="eyebrow">{{ profile.name }} / {{ profile.englishName }}</p>
        <div class="home-hero__content">
          <h1 id="intro-heading">{{ profile.title }}</h1>
          <div class="home-hero__overview">
            <p class="home-hero__intro">{{ profile.intro }}</p>
            <div class="home-hero__actions">
              <router-link :to="{ path: '/', hash: '#work-cases' }" class="button-primary">查看工作案例 ↓</router-link>
              <router-link :to="{ path: '/about', hash: '#experience' }" class="button-secondary">工作經歷 ↗</router-link>
            </div>
            <div class="home-hero__links">
              <a :href="`mailto:${profile.email}`" class="contact-link">Email</a>
              <a :href="profile.githubUrl" target="_blank" rel="noreferrer" class="contact-link">GitHub ↗</a>
            </div>
          </div>
        </div>
      </section>

      <section id="work-cases" class="section-block" aria-labelledby="work-heading">
        <div class="section-heading">
          <p class="eyebrow">01 / Selected work</p>
          <h2 id="work-heading">代表工作成果</h2>
          <p class="page-lead">我處理既有系統的效能、資料一致性與 LLM 地址分析。各案例說明我採用的方案、驗證方法及結果適用範圍。</p>
        </div>
        <div class="project-list">
          <ProjectListItem v-for="project in workCases" :key="project.id" :project="project" />
        </div>
        <p class="evidence-note">我以問題、取捨與驗證說明工作成果，保留量測條件及尚未確認的部分。</p>
        <div class="section-cta">
          <router-link to="/project?kind=work" class="button-secondary">全部工作案例 ↗</router-link>
        </div>
      </section>

      <section class="section-block" aria-labelledby="agent-heading">
        <div class="section-heading">
          <p class="eyebrow">02 / Working with agents</p>
          <h2 id="agent-heading">我如何安排人與 Agent 的工作</h2>
          <p class="page-lead">我用任務契約與決策紀錄安排協作，再依實際產物驗收。</p>
        </div>
        <div class="agent-grid">
          <div class="agent-ownership">
            <div class="ownership-item">
              <h3>我主導的工作</h3>
              <p>{{ profile.summary[1] }}</p>
            </div>
            <div class="ownership-item">
              <h3>Agent 執行</h3>
              <p>{{ profile.summary[2] }}</p>
            </div>
            <div class="ownership-item">
              <h3>我的工程判斷</h3>
              <ul class="plain-list">
                <li v-for="item in engineeringPrinciples" :key="item">{{ item }}</li>
              </ul>
            </div>
          </div>
          <ol class="workflow-list">
            <li v-for="(item, index) in focusAreas" :key="item.title">
              <span class="workflow-list__number" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
              <div><h3>{{ item.title }}</h3><p>{{ item.text }}</p></div>
            </li>
          </ol>
        </div>
        <div class="section-cta">
          <router-link to="/writing/agent-replanning-decision-history" class="button-secondary">閱讀決策與交接案例 ↗</router-link>
        </div>
      </section>

      <section class="section-block" aria-labelledby="public-heading">
        <div class="section-heading">
          <p class="eyebrow">03 / Public projects</p>
          <h2 id="public-heading">精選公開作品</h2>
          <p class="page-lead">我選了三個有公開程式碼、測試或交付紀錄的作品，並在詳情說明目前完成度與待驗收範圍。</p>
        </div>
        <div class="project-list">
          <ProjectListItem v-for="project in publicProjects" :key="project.id" :project="project" />
        </div>
        <div class="section-cta">
          <router-link to="/project?kind=public" class="button-secondary">所有公開作品與原始碼 ↗</router-link>
        </div>
      </section>

      <section class="section-block" aria-labelledby="writing-heading">
        <div class="section-heading">
          <p class="eyebrow">04 / Field notes</p>
          <h2 id="writing-heading">從實際問題留下的技術筆記</h2>
          <p class="page-lead">我記下輸出一致性、LLM 地圖資訊判斷與 Agent 重新規劃時遇到的問題及取捨。</p>
        </div>
        <div class="writing-list">
          <WritingListItem v-for="note in featuredWritings" :key="note.slug" :writing="note" />
        </div>
        <div class="section-cta">
          <router-link to="/writing" class="button-secondary">閱讀所有文章 ↗</router-link>
        </div>
      </section>

      <section class="section-block home-contact" aria-labelledby="contact-heading">
        <div class="section-heading">
          <p class="eyebrow">05 / Contact</p>
          <h2 id="contact-heading">求職與技術交流</h2>
          <p class="page-lead">歡迎交流後端開發、既有系統重構、LLM 應用或 Agent 工作流程。</p>
        </div>
        <div class="home-hero__links">
          <a :href="`mailto:${profile.email}`" class="contact-link">{{ profile.email }}</a>
          <a :href="profile.githubUrl" target="_blank" rel="noreferrer" class="contact-link">GitHub ↗</a>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import AsyncState from '../components/common/AsyncState.vue';
import ProjectListItem from '../components/content/ProjectListItem.vue';
import WritingListItem from '../components/content/WritingListItem.vue';
import { useAsyncData } from '../composables/useAsyncData.js';
import { loadSiteContent } from '../composables/useSiteContent.js';
import { projectRepository, writingRepository } from '../repositories/index.js';

const { data: homeData, error, isLoading, reload } = useAsyncData(async () => {
  const [site, work, projects, writings] = await Promise.all([
    loadSiteContent(),
    projectRepository.list({ kind: 'work', featured: true, limit: 3 }),
    projectRepository.list({ kind: 'public', featured: true, limit: 3 }),
    writingRepository.list({ featured: true, limit: 3 }),
  ]);
  return { site, work: work.items, projects: projects.items, writings: writings.items };
});

const profile = computed(() => homeData.value?.site.profile ?? {});
const engineeringPrinciples = computed(() => homeData.value?.site.engineeringPrinciples ?? []);
const focusAreas = computed(() => homeData.value?.site.focusAreas ?? []);
const workCases = computed(() => homeData.value?.work ?? []);
const publicProjects = computed(() => homeData.value?.projects ?? []);
const featuredWritings = computed(() => homeData.value?.writings ?? []);
</script>

<style scoped>
.home-hero {
  display: grid;
  gap: 1.5rem;
  padding-bottom: clamp(2.5rem, 5vw, 4rem);
  border-bottom: 1px solid var(--line);
}
.home-hero__content {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  gap: clamp(2rem, 6vw, 7rem);
  align-items: start;
}
.home-hero h1 {
  max-width: 20ch;
  font-size: clamp(1.9rem, 3.2vw, 3.4rem);
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: -0.035em;
  text-wrap: balance;
}
.home-hero__overview { display: grid; gap: 1.5rem; padding-top: 0.4rem; }
.home-hero__intro { font-size: 1.05rem; color: var(--text-secondary); line-height: 1.9; max-width: 42ch; }
.home-hero__actions, .home-hero__links { display: flex; align-items: center; flex-wrap: wrap; gap: 0.75rem 1.25rem; }
.home-hero__links { font-family: 'DM Mono', 'Noto Sans TC', monospace; }
.section-cta { display: flex; }
.evidence-note { max-width: 76ch; font-size: 0.82rem; color: var(--text-secondary); line-height: 1.8; }
.agent-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: clamp(2rem, 6vw, 6rem); }
.agent-ownership { display: grid; gap: 1.75rem; align-content: start; }
.ownership-item { display: grid; gap: 0.75rem; }
.agent-grid h3 { font-size: 1rem; font-weight: 600; line-height: 1.6; }
.agent-grid p { color: var(--text-secondary); font-size: 0.92rem; line-height: 1.85; }
.workflow-list { display: grid; gap: 0; list-style: none; padding: 0; margin: 0; border-top: 1px solid var(--line); }
.workflow-list li { display: grid; grid-template-columns: 2rem minmax(0, 1fr); gap: 0.75rem; padding: 1.1rem 0; border-bottom: 1px solid var(--line); }
.workflow-list__number { padding-top: 0.25rem; font-family: 'DM Mono', 'Noto Sans TC', monospace; font-size: 0.75rem; color: var(--accent-strong); }
.workflow-list p { margin-top: 0.35rem; }
.home-contact { padding-top: 2.5rem; border-top: 1px solid var(--line); }
@media (max-width: 900px) {
  .home-hero__content, .agent-grid { grid-template-columns: minmax(0, 1fr); gap: 2rem; }
  .home-hero h1 { max-width: 25ch; }
}
</style>
