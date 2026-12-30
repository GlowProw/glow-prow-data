import linksData from '../../data/links.json';
import {Cosmetic, Cosmetics} from './Cosmetics';
import {Set, Sets} from './Sets';

export type LinkKind = 'cosmetics' | 'sets';

export type LinkTargets = {
    /**
     * 关联的装饰品 ID 列表
     */
    cosmetics?: string[];
    /**
     * 关联的套装 ID 列表
     */
    sets?: string[];
};

type RawLinksData = Partial<Record<LinkKind, Record<string, LinkTargets>>>;

const LINK_KINDS: LinkKind[] = ['cosmetics', 'sets'];
const cosmeticsMap: Record<string, Cosmetic> = Cosmetics;
const setsMap: Record<string, Set> = Sets;

/**
 * 基于 data/links.json 构建对称的双向关联索引
 * @param declared 原始单向或双向声明数据
 */
function buildReciprocalLinks(declared: RawLinksData): Record<LinkKind, Record<string, LinkTargets>> {
    const graph: Record<LinkKind, Map<string, { cosmetics: globalThis.Set<string>; sets: globalThis.Set<string> }>> = {
        cosmetics: new Map(),
        sets: new Map(),
    };
    const sources: Record<LinkKind, Record<string, Cosmetic | Set>> = {
        cosmetics: cosmeticsMap,
        sets: setsMap,
    };

    const addEdge = (fromKind: LinkKind, fromId: string, toKind: LinkKind, toId: string) => {
        if (!sources[fromKind][fromId] || !sources[toKind][toId]) return;
        if (fromKind === toKind && fromId === toId) return;
        let bucket = graph[fromKind].get(fromId);
        if (!bucket) {
            bucket = {cosmetics: new globalThis.Set<string>(), sets: new globalThis.Set<string>()};
            graph[fromKind].set(fromId, bucket);
        }
        bucket[toKind].add(toId);
    };

    for (const kind of LINK_KINDS) {
        const entries = declared[kind] ?? {};
        for (const [id, targets] of Object.entries(entries)) {
            for (const targetKind of LINK_KINDS) {
                const targetIds = targets?.[targetKind] ?? [];
                for (const targetId of targetIds) {
                    addEdge(kind, id, targetKind, targetId);
                    addEdge(targetKind, targetId, kind, id);
                }
            }
        }
    }

    const serialize = (
        map: Map<string, { cosmetics: globalThis.Set<string>; sets: globalThis.Set<string> }>
    ): Record<string, LinkTargets> => {
        const output: Record<string, LinkTargets> = {};
        for (const [id, bucket] of map.entries()) {
            const entry: LinkTargets = {};
            if (bucket.cosmetics.size > 0) entry.cosmetics = [...bucket.cosmetics];
            if (bucket.sets.size > 0) entry.sets = [...bucket.sets];
            output[id] = entry;
        }
        return output;
    };

    return {
        cosmetics: serialize(graph.cosmetics),
        sets: serialize(graph.sets),
    };
}

/**
 * 将关联目标 ID 解析为已加载的装饰品与套装实体数组
 * @param targets 关联目标 ID 集合
 */
function resolveTargets(targets: LinkTargets): Array<Cosmetic | Set> {
    const linked: Array<Cosmetic | Set> = [];
    for (const id of targets.cosmetics ?? []) {
        if (cosmeticsMap[id]) linked.push(cosmeticsMap[id]);
    }
    for (const id of targets.sets ?? []) {
        if (setsMap[id]) linked.push(setsMap[id]);
    }
    return linked;
}

export const Links: Record<LinkKind, Record<string, LinkTargets>> = buildReciprocalLinks(linksData as RawLinksData);

for (const [id, targets] of Object.entries(Links.cosmetics)) {
    if (cosmeticsMap[id]) {
        cosmeticsMap[id].linked = resolveTargets(targets);
    }
}

for (const [id, targets] of Object.entries(Links.sets)) {
    if (setsMap[id]) {
        setsMap[id].linked = resolveTargets(targets);
    }
}
