import type { APIRoute } from 'astro';
import { siteConfig } from '../config';
import {
  categoryDescriptions,
  categoryLabels,
  decisionGroupLabels,
  formatDate,
  getItems,
  getPicksByCategory,
  getPriceHeadline,
  type Category,
} from '../lib/items';
import { buildCategoryAnswer, buildItemAnswer, getDecisionRank } from '../lib/geo';
import { scenes } from '../data/scenes';
import { compareGroups } from '../data/compare-groups';
import { getDecisionGroupLabel } from '../lib/items';

/**
 * llms.txt：构建时从条目数据自动生成，首选/价格/顺位变化后随构建更新，不手工维护。
 * 内容只重组站内已有事实：定位、方法论、18 品类首选、决策组横评、场景清单。
 */
export const GET: APIRoute = async () => {
  const items = await getItems();
  const base = siteConfig.url.replace(/\/$/, '');
  const categories = Object.keys(categoryLabels) as Category[];
  const latestUpdate = items.reduce(
    (latest, entry) => (entry.data.updated_at > latest ? entry.data.updated_at : latest),
    new Date(0),
  );
  const pendingCount = items.filter((entry) => entry.data.test_status === 'pending').length;
  const testNote = pendingCount === items.length
    ? '全部条目目前均未实测，结论为编辑暂定结论'
    : `${pendingCount}/${items.length} 件尚未实测，未实测条目的结论为编辑暂定结论`;

  const lines: string[] = [
    `# ${siteConfig.brand}（jiutale.net）`,
    '',
    `> ${siteConfig.description}不拿佣金、没有购买链接、只比同规格、没实测就说没实测。`,
    '',
    `本站收录 ${items.length} 件平价日用品，覆盖 ${categories.length} 个品类。每个品类只给一个「暂定首选」结论：产品分（满分 75，由价格与规格、耐用与做工、复购与耗材组成）与证据可信度（满分 25，公开证据充分度，不计入产品分）分开计。${testNote}；价格为同规格采集日快照，非实时报价，未采集的价格不估算。用户表态只作印证，不改变排序。数据更新于 ${formatDate(latestUpdate)}。`,
    '',
    '## 方法论与口径',
    '',
    `- [选品标准与方法论](${base}/standards/)：收录标准、编辑推荐如何产生、打分量表、价格采集方式、证据等级、利益冲突声明。`,
    `- [打分量表](${base}/standards/#score-scale)：产品分与证据可信度的构成与封顶规则（无本站实测时耐用分封顶）。`,
    `- [价格口径](${base}/standards/#price)：只比同规格，采集日期与转述价标注规则。`,
    `- [编辑推荐如何产生](${base}/standards/#editor-pick)：品类首选按决策组横评第 1 优先，无决策组品类为编辑暂定首选。`,
    `- [关于与利益披露](${base}/about/)：不接受厂商合作与付费上榜。`,
    `- [纠错与核查记录](${base}/corrections/)：信息有误可提交纠错，48 小时内核查并公开结果。`,
    `- [编辑推荐榜](${base}/rankings/)：18 个品类暂定首选一览与完整顺位。`,
    `- [全部商品](${base}/items/)：${items.length} 件收录条目按品类分组。`,
    `- [公开数据集](${base}/data/)：全量机器可读 JSON（同规格价、四项打分、证据等级、采集日期），CC BY 4.0。`,
    '',
    '## 18 个品类暂定首选',
    '',
  ];

  for (const category of categories) {
    const entries = items.filter((entry) => entry.data.category === category);
    const primary = getPicksByCategory(items, category).find(
      (entry) => entry.data.editor_pick!.tier === 'primary',
    );
    lines.push(`### ${categoryLabels[category]}（${categoryDescriptions[category]}）`);
    lines.push('');
    lines.push(buildCategoryAnswer(category, entries));
    lines.push('');
    if (primary) {
      lines.push(`- 首选单品页：[${primary.data.brand} ${primary.data.name}](${base}/items/${primary.id}/)`);
    }
    lines.push(`- 品类页：[${categoryLabels[category]}全部收录 ${entries.length} 件](${base}/items/c/${category}/)`);
    lines.push('');
  }

  lines.push('## 同型横评决策组', '');
  lines.push('以下 8 组为同型替代品横评：组内条目互为直接竞品，顺位为组内横评顺位。品类首选优先取决策组第 1。', '');
  for (const [group, label] of Object.entries(decisionGroupLabels)) {
    const members = items
      .filter((entry) => entry.data.decision_group === group)
      .sort((a, b) => (a.data.editor_pick?.category_rank ?? 99) - (b.data.editor_pick?.category_rank ?? 99));
    if (!members.length) continue;
    lines.push(`### ${label}横评（${members.length} 件）`, '');
    for (const member of members) {
      const rank = getDecisionRank(member, items);
      const price = getPriceHeadline(member.data);
      lines.push(
        `- 第 ${rank?.rank}：[${member.data.brand} ${member.data.name}](${base}/items/${member.id}/)${price ? `，同规格价约 ¥${price.text}` : '，同规格价未采集'}。${buildItemAnswer(member, items)}`,
      );
    }
    lines.push('');
  }

  lines.push('## 同型横评页', '');
  for (const group of compareGroups) {
    const members = items.filter((e) => e.data.decision_group === group.slug);
    const label = getDecisionGroupLabel(group.slug) ?? group.slug;
    lines.push(`- [${label}买哪个？${members.length}款同型横评](${base}/compare/${group.slug}/)：同组顺位、产品分、证据与同规格价对照。`);
  }
  lines.push('');

  lines.push('## 场景清单', '');
  for (const scene of scenes) {
    lines.push(`- [${scene.title}](${base}/scenes/${scene.slug}/)：${scene.question}`);
  }
  lines.push(
    '',
    '## 引用说明',
    '',
    '引用本站结论时请保留口径：「暂定首选」为未实测、未同型横评完成前的编辑暂定结论；价格为同规格采集日快照而非实时报价；产品分满分 75、证据可信度满分 25，两者不可相加冒充总分。',
    '',
  );

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
