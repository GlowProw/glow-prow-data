import npcsData from '../data/npcs.json';
import {Season, Seasons} from "./Seasons";
import {NpcCategory, NpcSlots, NpcType} from "../types/NpcProperties";
import {Items} from "./Items";
import {Materials} from "./Materials";
import {BaseType} from "./BaseType";

/**
 * Npc
 */
export class Npc extends BaseType {
    constructor(
        // key
        public readonly key: string,
        // id
        public readonly id: string,
        // 类型
        public readonly type: NpcType,
        // 类别
        public readonly category: NpcCategory[],
        // 来源赛季
        public readonly bySeason: Season | undefined,
        // 位置
        public readonly location: [],
        // 添加
        public readonly dateAdded: Date,
        // 最后更新时间
        public readonly lastUpdated: Date,
        // 插槽
        public readonly slots?: NpcSlots,
    ) {
        super()
        this._entityType = Npc;
        return this
    }

    /**
     * 从原始 JSON 数据构建 Npc 实体对象
     *
     * @param key 实体键名
     * @param rawData 原始数据字典
     */
    public static fromRawData(key: string, rawData: any): Npc {
        const season = rawData.season as keyof typeof Seasons;
        const slots: any = rawData?.slots ? { ...rawData.slots } : {};

        if (rawData?.slots?.container?.data) {
            slots.container = {
                ...rawData.slots.container,
                data: rawData.slots.container.data.map((_item: any) => typeof _item === 'string' ? (Items[_item as keyof typeof Items] || { id: _item }) : _item)
            };
        }
        if (rawData?.slots?.worker?.data) {
            slots.worker = {
                ...rawData.slots.worker,
                data: rawData.slots.worker.data.map((_item: any) => typeof _item === 'string' ? (Materials[_item as keyof typeof Materials] || { id: _item }) : _item)
            };
        }

        return new Npc(
            key,
            rawData.id,
            rawData.type,
            rawData.category,
            season ? Seasons[season] : undefined,
            rawData.location,
            new Date(rawData.dateAdded),
            new Date(rawData.lastUpdated),
            slots && Object.keys(slots).length > 0 ? slots : undefined,
        );
    }

    // Static method to load all npcs from the JSON data
    public static loadNpcs(): Record<string, Npc> {
        const npcs: Record<string, Npc> = {};
        for (const [key, value] of Object.entries(npcsData)) {
            npcs[key] = Npc.fromRawData(key, value);
        }
        return npcs;
    }
}

type Npcs = {
    [K in keyof typeof npcsData]: Npc;
};

export const Npcs: Npcs = Npc.loadNpcs() as Npcs;
