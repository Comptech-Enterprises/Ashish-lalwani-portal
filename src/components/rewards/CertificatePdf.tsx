/**
 * The downloadable certificate: the same design as CertificatePreview.
 * Imported only on demand, because the PDF library is large.
 */
import {
  Circle,
  Document,
  Font,
  Page,
  Path,
  StyleSheet,
  Svg,
  Text,
  View,
  pdf,
} from '@react-pdf/renderer';
import { formatDate } from '@/lib/format';
import type { CertificateDetails } from './CertificatePreview';

// PDF rendering cannot read CSS variables, so these repeat the design tokens.
const COLORS = {
  bg: '#efede8',
  text: '#111111',
  muted: '#6b6b6b',
  gold: '#b79b6f',
  goldInk: '#8a6b3e',
};

Font.register({ family: 'Cormorant', src: '/fonts/cormorant-garamond-600.ttf', fontWeight: 600 });
Font.register({
  family: 'Manrope',
  fonts: [
    { src: '/fonts/manrope-400.ttf', fontWeight: 400 },
    { src: '/fonts/manrope-600.ttf', fontWeight: 600 },
  ],
});
// Never split a name or a title across lines with a hyphen.
Font.registerHyphenationCallback((word) => [word]);

const styles = StyleSheet.create({
  page: { backgroundColor: COLORS.bg, padding: 28, fontFamily: 'Manrope', color: COLORS.text },
  outerBorder: { flex: 1, borderWidth: 2, borderColor: COLORS.gold, padding: 4 },
  innerBorder: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.gold,
    padding: 34,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heading: { fontFamily: 'Cormorant', fontWeight: 600 },
  center: { alignItems: 'center' },
  eyebrow: { fontSize: 11, fontWeight: 600, letterSpacing: 2.4, color: COLORS.goldInk },
  footer: { flexDirection: 'row', width: '100%', alignItems: 'flex-end', fontSize: 11 },
  footerSide: { flex: 1 },
  label: { color: COLORS.muted, marginBottom: 3 },
});

function CertificateDocument({ name, courseTitle, issuedAt, credentialCode }: CertificateDetails) {
  return (
    <Document title={`Certificate of completion: ${courseTitle}`} author="Academy">
      <Page size="A4" orientation="landscape" style={styles.page}>
        <View style={styles.outerBorder}>
          <View style={styles.innerBorder}>
            <Text style={[styles.heading, { fontSize: 32 }]}>Academy</Text>
            <View style={styles.center}>
              <Text style={styles.eyebrow}>CERTIFICATE OF COMPLETION</Text>
              <Text style={[styles.heading, { fontSize: 50, marginTop: 12 }]}>{name}</Text>
              <Text style={{ fontSize: 13, color: COLORS.muted, marginTop: 8 }}>
                has successfully completed
              </Text>
              <Text style={[styles.heading, { fontSize: 26, color: COLORS.goldInk, marginTop: 6 }]}>
                {courseTitle}
              </Text>
            </View>
            <View style={styles.footer}>
              <View style={styles.footerSide}>
                <Text style={styles.label}>Date</Text>
                <Text>{issuedAt ? formatDate(issuedAt) : ''}</Text>
              </View>
              <Svg width={58} height={58} viewBox="0 0 24 24">
                <Circle cx="12" cy="8" r="6" stroke={COLORS.gold} strokeWidth={1.5} fill="none" />
                <Path
                  d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"
                  stroke={COLORS.gold}
                  strokeWidth={1.5}
                  fill="none"
                />
              </Svg>
              <View style={[styles.footerSide, { alignItems: 'flex-end' }]}>
                <Text style={styles.label}>Credential ID</Text>
                <Text>{credentialCode}</Text>
              </View>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}

export async function downloadCertificate(details: CertificateDetails): Promise<void> {
  const blob = await pdf(<CertificateDocument {...details} />).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Academy-Certificate-${details.name.trim().replace(/\s+/g, '-')}.pdf`;
  link.click();
  // Revoked later: some browsers still read the file after the click returns.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
