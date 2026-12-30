import setsData from '../../data/sets.json';
import {SetType} from '../../types/SetProperties';
import {BaseType} from "../BaseType";
import type {Cosmetic} from "./Cosmetics";

type RawSet = {
    /**
     * 套装唯一标识
     */
    id: string;
    /**
     * 套装类型
     */
    type: SetType;
    /**
     * 是否为非官方分组
     */
    inofficial?: boolean;
};

const typedSetsData = setsData as Record<string, RawSet>;

/**
 * 集合
 */
export class Set extends BaseType {
    /**
     * 关联的装饰品或套装列表，由 internal/Links 根据 data/links.json 自动填充
     */
    public linked?: Array<Cosmetic | Set>;

    constructor(
        public readonly id: string,
        public readonly type: SetType,
        public readonly inofficial?: boolean
    ) {
        super();
        this._entityType = Set;
        this._entityTypeName = 'Set';
        return this;
    }

    /**
     * 从原始 JSON 数据加载全部套装实体
     */
    public static loadSets(): Record<string, Set> {
        const sets: Record<string, Set> = {};
        for (const [key, value] of Object.entries(typedSetsData)) {
            sets[key] = new Set(
                value.id,
                value.type as SetType,
                value.inofficial ?? false
            );
        }
        return sets;
    }
}

type Sets = {
    [K in keyof typeof setsData]: Set;
};

export const Sets = Set.loadSets() as Sets;
