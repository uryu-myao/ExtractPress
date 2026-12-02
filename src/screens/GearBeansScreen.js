import { useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Reanimated from 'react-native-reanimated';
import BeansList from '../components/BeansList';
import GearList from '../components/GearList';
import IconButton from '../components/base/IconButton';
import ShelfTabs, { SIDES, SlotCount, TAB_OVERLAP, useShelfPager } from '../components/ShelfTabs';
import { GEAR_LIMIT } from '../constants/gear';
import { useDatabase } from '../data/DatabaseProvider';
import { OPEN_BAG_LIMIT, countFinishedBags, listGearWithUse, listShelfBags, onCupsChanged, onShelfChanged } from '../data/repository';
import { layout } from '../theme/tokens';
import ScreenFrame from './ScreenFrame';

/**
 * Beans & gear (Round 14, 17c / 17d): 3d (My beans) and 3b (My gear) as one
 * screen, from Home's "See all beans & gear ›" (on the side Home had open)
 * and Profile's My beans / My gear rows. Beans first, then gear (Uryu,
 * 2026-11-17; was "Gear & beans", gear first).
 *
 * Header: compact, Back + "Beans & gear" (Edit cup's pattern).
 * Under it the shelf's tabs (ShelfTabs, as Home), with the open side's slot
 * count at the row's right end: "5 / 8 On the shelf" (37n) / "3 / 5 On the shelf".
 * The body is the open side's: GearList (37n's grid of gear tiles) or
 * BeansList (37c's grid of bag tiles, Add a bag, Finished bags ›). A tab or a sideways
 * swipe swaps all of it, slot count included; the tab follows the swipe
 * past the midpoint.
 *
 * The two sides are pages a screen wide. The pages' box takes the open
 * side's height, so the shorter side doesn't scroll on into the other's
 * length. Both sides start under the open tab's underline, not on it
 * (Uryu, on device, 2026-10-27): gear's first row has no rule over it, and
 * beans' first card sits gap.section under it. 17c / 17d follow (Design
 * Round 15, addendum).
 *
 * Props: side ('beans' | 'gear', the one to open on; beans by default), onBack, onAddGear,
 * onEditGear(gear), onAddBag, onFinished, onEditBag(bag)
 */
export default function GearBeansScreen({ side: openOn = SIDES[0], onBack, onAddGear, onEditGear, onAddBag, onFinished, onEditBag }) {
  const db = useDatabase();
  const [data, setData] = useState(null);
  const [heights, setHeights] = useState({});
  const placed = useRef(false);
  const { width } = useWindowDimensions();
  const { side, progress, select, scrollProps } = useShelfPager(width, openOn);

  useEffect(() => {
    const load = () =>
      Promise.all([listGearWithUse(db), listShelfBags(db), countFinishedBags(db)]).then(
        ([gear, bags, finished]) => setData({ gear, bags, finished }),
        (error) => console.error('[17c] could not read the shelf', error)
      );
    load();
    const offShelf = onShelfChanged(load);
    const offCups = onCupsChanged(load);
    return () => {
      offShelf();
      offCups();
    };
  }, [db]);

  // Opened on the second side (gear): start there, once the pages are laid out.
  const onPagerLayout = () => {
    if (placed.current) return;
    placed.current = true;
    if (openOn === SIDES[1]) scrollProps.ref.current?.scrollTo({ x: width, animated: false });
  };
  const measure = (key) => (e) => {
    const h = e.nativeEvent.layout.height;
    setHeights((was) => (was[key] === h ? was : { ...was, [key]: h }));
  };

  const slot =
    side === 'gear'
      ? data && { value: `${data.gear.length} / ${GEAR_LIMIT}`, label: 'On the shelf' }
      : data && { value: `${data.bags.length} / ${OPEN_BAG_LIMIT}`, label: 'On the shelf' };
  return (
    <ScreenFrame scroll compact title="Beans & gear" leading={<IconButton icon="chevronLeft" accessibilityLabel="Back" onPress={onBack} />}>
      {data ? (
        <View>
          <ShelfTabs active={side} progress={progress} counts={{ gear: data.gear.length, beans: data.bags.length }} onSelect={select} trailing={<SlotCount {...slot} />} />
          <Reanimated.ScrollView
            {...scrollProps}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onLayout={onPagerLayout}
            style={[styles.pager, heights[side] != null && { height: heights[side] }]}
            contentContainerStyle={styles.pagerContent}>
            <View style={[styles.page, styles.edge, { width }]} onLayout={measure('beans')}>
              <BeansList bags={data.bags} finished={data.finished} onAddBag={onAddBag} onFinished={onFinished} onEditBag={onEditBag} />
            </View>
            <View style={[styles.page, styles.edge, { width }]} onLayout={measure('gear')}>
              <GearList gear={data.gear} onAddGear={onAddGear} onEditGear={onEditGear} />
            </View>
          </Reanimated.ScrollView>
        </View>
      ) : null}
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  // Out to the screen's edges; each page pads the gutter back in.
  pager: {
    marginHorizontal: -layout.gutter,
  },
  // Each page keeps its own height (measured), not the taller one's.
  pagerContent: {
    alignItems: 'flex-start',
  },
  // From the underline's foot: the tab row overlaps the pages by
  // TAB_OVERLAP. Gear's rows then start on their own listRow padding.
  page: {
    paddingTop: TAB_OVERLAP,
    paddingHorizontal: layout.gutter,
  },
  // Both sides (Design Round 31 v2, 37c / 37n): the dots run edge to edge
  // from the tabs' divider, which BeansList / GearList draw at their top;
  // the open tab's underline sits centred on it, as on Home.
  edge: {
    paddingTop: 0,
    paddingHorizontal: 0,
  },
});
