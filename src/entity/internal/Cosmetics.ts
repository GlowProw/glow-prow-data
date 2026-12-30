import cosmeticsData from '../../data/cosmetics.json';
import {CosmeticEffect, PlayerAppearanceType, PlayerOutfitType, ShipCosmeticType} from '../../types/CosmeticProperties';
import {Rarity} from '../../types/Rarity';
import {Contract, Contracts} from '../Contracts';
import {Event, Events} from '../Events';
import {Item, Items} from '../Items';
import {Material, Materials} from '../Materials';
import {Season, Seasons} from '../Seasons';
import {Set, Sets} from './Sets';
import {WorldEvent, WorldEvents} from '../WorldEvents';
import {Faction, Factions} from "../Factions";
import {Ship, Ships} from "../Ships";
import {BaseType} from "../BaseType";

/**
 * 装饰
 */
export class Cosmetic extends BaseType {
    /**
     * 关联的装饰品或套装列表，由 internal/Links 根据 data/links.json 自动填充
     */
    public linked?: Array<Cosmetic | Set>;

    constructor(
        public readonly id: string,
        public readonly type: ShipCosmeticType | PlayerOutfitType | PlayerAppearanceType,
        public readonly dateAdded: Date,
        public readonly lastUpdated: Date,
        public readonly rarity?: Rarity,
        public readonly tier?: number,
        public readonly set?: Set,
        public readonly obtainable?: string | Item | Array<string | Item> | Array<Array<string | Item> | Item | string>,
        public readonly pieces?: Array<ShipCosmeticType>,
        public readonly effect?: CosmeticEffect | CosmeticEffect[],
        public readonly season?: Season,
        public readonly faction?: Faction,
        public readonly ship?: Ship,
        public readonly contract?: Contract,
        public basic?: Cosmetic,
        public upgrades?: Cosmetic[],
        public readonly required?: Map<Material, number>,
        public readonly requiredRank?: string,
        public readonly bounty?: string,
        public readonly event?: Event,
        public readonly worldEvent?: WorldEvent | WorldEvent[],
        public readonly removed?: Date
    ) {
        super();
        this._entityType = Cosmetic;
        return this;
    }

    /**
     * 从单条原始数据构造装饰品实体
     * @param rawData 原始装饰品数据
     */
    public static fromRawData(rawData: any): Cosmetic {
        const season = rawData.season as keyof typeof Seasons;
        const faction = rawData.faction as keyof typeof Factions;
        const ship = rawData.ship as keyof typeof Ships;
        const set = rawData.set as keyof typeof Sets;
        const contract = rawData.contract as keyof typeof Contracts;
        const event = rawData.event as keyof typeof Events;
        const worldEvent = Array.isArray(rawData.worldEvent)
            ? rawData.worldEvent.map((_worldEvent: string) => WorldEvents[_worldEvent as keyof typeof WorldEvents])
            : WorldEvents[rawData.worldEvent as keyof typeof WorldEvents];
        const required = rawData.required ? new Map<Material, number>() : undefined;
        if (required) {
            for (const [requiredKey, quantity] of Object.entries(rawData.required)) {
                const requiredMaterial = requiredKey as keyof typeof Materials;
                required.set(Materials[requiredMaterial], quantity as number);
            }
        }
        let obtainable = rawData.obtainable ?? undefined;
        if (Array.isArray(obtainable)) {
            const _obtainable = new Array<Array<string | Item> | string | Item>();
            for (const obtainableKey of rawData.obtainable as Array<keyof typeof Items>) {
                if (Array.isArray(obtainableKey)) {
                    const obtainableGroup = new Array<string | Item>();
                    for (const subKey of obtainableKey as Array<keyof typeof Items>) {
                        const obtainableItem = Items[subKey];
                        if (obtainableItem && obtainableItem.type === "chest") {
                            obtainableGroup.push(obtainableItem);
                        } else {
                            obtainableGroup.push(subKey);
                        }
                    }
                    _obtainable.push(obtainableGroup);
                } else {
                    const obtainableItem = Items[obtainableKey];
                    if (obtainableItem && obtainableItem.type === "chest") {
                        _obtainable.push(obtainableItem);
                    } else {
                        _obtainable.push(obtainableKey);
                    }
                }
            }
            obtainable = _obtainable;
        } else if (obtainable) {
            const obtainableItem = Items[rawData.obtainable as keyof typeof Items];
            if (obtainableItem && obtainableItem.type === "chest") {
                obtainable = obtainableItem;
            }
        }

        return new Cosmetic(
            rawData.id,
            rawData.type,
            new Date(rawData.dateAdded),
            new Date(rawData.lastUpdated),
            rawData.rarity as Rarity ?? undefined,
            rawData.tier ?? undefined,
            rawData.set ? Sets[set] : undefined,
            obtainable,
            rawData.pieces ?? undefined,
            rawData.effect ?? undefined,
            rawData.season ? Seasons[season] : undefined,
            rawData.faction ? Factions[faction] : undefined,
            rawData.ship ? Ships[ship] : undefined,
            rawData.contract ? Contracts[contract] : undefined,
            undefined,
            undefined,
            required,
            rawData.requiredRank ?? undefined,
            rawData.bounty ?? undefined,
            rawData.event ? Events[event] : undefined,
            worldEvent ?? undefined,
            rawData.removed ? new Date(rawData.removed) : undefined
        );
    }

    /**
     * 关联装饰品的基础形态与升级形态引用
     * @param key 装饰品键名
     * @param rawData 原始装饰品数据
     * @param cosmetics 已加载的装饰品字典
     */
    public static updateCosmeticWithUpgrades(key: string, rawData: any, cosmetics: Record<string, Cosmetic>) {
        if (rawData.basic) {
            const basic = cosmetics[rawData.basic];
            if (basic) cosmetics[key].basic = basic;
        }
        if (rawData.upgrades) {
            cosmetics[key].upgrades = rawData.upgrades.map((upgradeCosmetic: string) => cosmetics[upgradeCosmetic]);
        }
    }

    /**
     * 从原始 JSON 数据加载全部装饰品实体
     */
    public static loadCosmetics(): Record<string, Cosmetic> {
        const cosmetics: Record<string, Cosmetic> = {};
        for (const [key, value] of Object.entries(cosmeticsData)) {
            cosmetics[key] = Cosmetic.fromRawData(value);
        }
        for (const [key, value] of Object.entries(cosmeticsData)) {
            Cosmetic.updateCosmeticWithUpgrades(key, value, cosmetics);
        }
        return cosmetics;
    }
}

type Cosmetics = {
    [K in keyof typeof cosmeticsData]: Cosmetic;
};

export const Cosmetics: Cosmetics = Cosmetic.loadCosmetics() as Cosmetics;
