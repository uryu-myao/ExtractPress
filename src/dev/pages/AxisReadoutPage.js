import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import InlineAction from '../../components/base/InlineAction';
import AxisReadout, { AxisReadouts } from '../../components/base/AxisReadout';
import { TASTE_AXES } from '../../constants/tasteAxes';
import { color, shape, spacing } from '../../theme/tokens';
import { HarnessCase, HarnessGroup, HarnessPage } from '../harness';

/**
 * AxisReadout (41b: a ruler and a pin) in every state, on a raised card
 * under the scale, as it is shown. Check value 1 against Not noted first: a
 * pin flush left on the ruler against words with no pin, in colour and in
 * greyscale.
 */
const [A, B, C, D, E] = TASTE_AXES;

function Card({ step = false, children }) {
  return (
    <View style={styles.card}>
      <AxisReadouts step={step}>{children}</AxisReadouts>
    </View>
  );
}

/** 5c's motion, again on each press: two slides (down, up) and a first reading turning to its colour. */
function Replay() {
  const [run, setRun] = useState(0);
  return (
    <HarnessCase label="3.4 → 3.1 · 2 → 4.2 · first reading 2.6">
      <Card key={run}>
        <AxisReadout axis={A.id} previous={3.4} value={3.1} animate animateDelay={300} />
        <AxisReadout axis={C.id} previous={2} value={4.2} animate animateDelay={300} />
        <AxisReadout axis={E.id} value={2.6} animate animateDelay={300} />
      </Card>
      <InlineAction label="Play again" onPress={() => setRun((n) => n + 1)} />
    </HarnessCase>
  );
}

export default function AxisReadoutPage() {
  return (
    <HarnessPage>
      <HarnessGroup title="value 1 beside Not noted (computed)">
        <HarnessCase label="1 — the pin flush left is the reading · Not noted yet — no pin">
          <Card>
            <AxisReadout axis={B.id} value={1} />
            <AxisReadout axis={E.id} value={null} />
          </Card>
        </HarnessCase>
      </HarnessGroup>
      <HarnessGroup title="computed (Home, 5c, 8f)">
        <HarnessCase label="every axis: 1 · 2.5 · 3.5 · 5 · not noted">
          <Card>
            {TASTE_AXES.map((axis, i) => (
              <AxisReadout key={axis.id} axis={axis.id} value={[1, 2.5, 3.5, 5, null][i % 5]} />
            ))}
          </Card>
        </HarnessCase>
      </HarnessGroup>
      <HarnessGroup title="entered (2c, 11a): Not noted, no yet">
        <HarnessCase label="3.5 · 5 · 1 · Not noted">
          <Card>
            <AxisReadout axis={A.id} tone="entered" value={3.5} />
            <AxisReadout axis={C.id} tone="entered" value={5} />
            <AxisReadout axis={B.id} tone="entered" value={1} />
            <AxisReadout axis={D.id} tone="entered" value={null} />
          </Card>
        </HarnessCase>
      </HarnessGroup>
      <HarnessGroup title="8f: the 48 step-word column (serif italic)">
        <HarnessCase label="3.8 Bold · 2.3 Light · 2.9 Medium · 1.2 Faint · not noted">
          <Card step>
            {TASTE_AXES.map((axis, i) => (
              <AxisReadout key={axis.id} axis={axis.id} step value={[3.8, 2.3, 2.9, 1.2, null][i % 5]} />
            ))}
          </Card>
        </HarnessCase>
      </HarnessGroup>
      <HarnessGroup title="5c: the before pin (border.muted) behind the after pin">
        <HarnessCase label="3.4 → 3.1 (down) · 2 → 2.3 (up)">
          <Card>
            <AxisReadout axis={A.id} previous={3.4} value={3.1} />
            <AxisReadout axis={D.id} previous={2} value={2.3} />
          </Card>
        </HarnessCase>
      </HarnessGroup>
      <HarnessGroup title="5c: the change played (animate)">
        <Replay />
      </HarnessGroup>
    </HarnessPage>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: shape.borderWidth.box,
    borderColor: color.border.container,
    backgroundColor: color.surface.raised,
    paddingVertical: spacing.inset.container.v,
    paddingHorizontal: spacing.inset.container.h,
  },
});
