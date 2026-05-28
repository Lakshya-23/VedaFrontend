"use client";

import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
import type { GeneratedPaper } from "@/types";

Font.register({
  family: "Bricolage",
  fonts: [
    {
      src: "https://fonts.gstatic.com/s/bricolagegrotesque/v9/3y9U6as8bTXq_nANBjzKo3IeZx8z6up5BeSl5jBNz_19PpbpMXuECpwUxJBOm_OJWiaaD30YfKfjZZoLvRviyM0.ttf",
      fontWeight: 400,
    },
    {
      src: "https://fonts.gstatic.com/s/bricolagegrotesque/v9/3y9U6as8bTXq_nANBjzKo3IeZx8z6up5BeSl5jBNz_19PpbpMXuECpwUxJBOm_OJWiaaD30YfKfjZZoLvRviyM0.ttf",
      fontWeight: 400,
      fontStyle: "italic",
    },
    {
      src: "https://fonts.gstatic.com/s/bricolagegrotesque/v9/3y9U6as8bTXq_nANBjzKo3IeZx8z6up5BeSl5jBNz_19PpbpMXuECpwUxJBOm_OJWiaaD30YfKfjZZoLvfzlyM0.ttf",
      fontWeight: 700,
    },
    {
      src: "https://fonts.gstatic.com/s/bricolagegrotesque/v9/3y9U6as8bTXq_nANBjzKo3IeZx8z6up5BeSl5jBNz_19PpbpMXuECpwUxJBOm_OJWiaaD30YfKfjZZoLvfzlyM0.ttf",
      fontWeight: 700,
      fontStyle: "italic",
    },
  ],
});

Font.registerHyphenationCallback((word) => [word]);

const s = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: "Bricolage",
    fontSize: 11,
    color: "#1a1a1a",
    lineHeight: 1.6,
  },
  center: { textAlign: "center" },
  bold: { fontWeight: 700 },
  schoolName: {
    fontSize: 16,
    fontWeight: 700,
    textAlign: "center",
    marginBottom: 2,
  },
  meta: { fontSize: 11, textAlign: "center", marginBottom: 1 },
  hr: {
    borderBottomWidth: 1,
    borderBottomColor: "#d4d4d4",
    marginVertical: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 700,
    textAlign: "center",
    marginTop: 14,
    marginBottom: 2,
  },
  sectionHeading: {
    fontSize: 11,
    fontWeight: 700,
    textAlign: "center",
    marginBottom: 1,
  },
  sectionInstruction: {
    fontSize: 10,
    fontStyle: "italic",
    textAlign: "center",
    color: "#737373",
    marginBottom: 8,
  },
  question: { marginBottom: 6, flexDirection: "row", flexWrap: "wrap" },
  qNum: { fontWeight: 700, marginRight: 4 },
  diffBadge: {
    fontSize: 8,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
    marginRight: 4,
  },
  easy: { backgroundColor: "#d1fae5", color: "#047857" },
  moderate: { backgroundColor: "#fef3c7", color: "#b45309" },
  challenging: { backgroundColor: "#ffe4e6", color: "#be123c" },
  marks: { color: "#737373" },
  endText: {
    textAlign: "center",
    fontWeight: 700,
    marginTop: 12,
    marginBottom: 12,
  },
  akTitle: { fontSize: 13, fontWeight: 700, marginBottom: 6 },
  akItem: { marginBottom: 4 },
});

const diffStyle: Record<string, any> = {
  Easy: s.easy,
  Moderate: s.moderate,
  Challenging: s.challenging,
};

interface Props {
  paper: GeneratedPaper;
  schoolName: string;
  maxMarks: number;
}

export default function PdfDocument({ paper, schoolName, maxMarks }: Props) {
  return (
    <Document>
      <Page size="A4" style={s.page}>
        {/* Header */}
        <Text style={s.schoolName}>{schoolName}</Text>
        <Text style={s.meta}>Subject: {paper.subject}</Text>
        <Text style={s.meta}>Class: {paper.className}</Text>
        <View style={s.hr} />

        <View style={s.row}>
          <Text>
            <Text style={s.bold}>Time Allowed:</Text> {paper.timeAllowed}
          </Text>
          <Text>
            <Text style={s.bold}>Maximum Marks:</Text> {maxMarks}
          </Text>
        </View>

        <Text style={{ fontStyle: "italic", color: "#737373", marginBottom: 6 }}>
          All questions are compulsory unless stated otherwise.
        </Text>

        {/* Student info */}
        <Text style={{ marginBottom: 2 }}>
          <Text style={s.bold}>Name:</Text> ____________________
        </Text>
        <Text style={{ marginBottom: 2 }}>
          <Text style={s.bold}>Roll Number:</Text> ________________
        </Text>
        <Text style={{ marginBottom: 10 }}>
          <Text style={s.bold}>Class:</Text> {paper.className}{"    "}
          <Text style={s.bold}>Section:</Text> ________
        </Text>

        {/* Sections */}
        {paper.sections.map((sec, si) => (
          <View key={si} wrap={false}>
            <Text style={s.sectionTitle}>{sec.title}</Text>
            <Text style={s.sectionHeading}>{sec.heading}</Text>
            <Text style={s.sectionInstruction}>{sec.instruction}</Text>

            {sec.questions.map((q) => (
              <View key={q.number} style={s.question}>
                <Text style={s.qNum}>{q.number}.</Text>
                <Text style={[s.diffBadge, diffStyle[q.difficulty] || {}]}>
                  {q.difficulty}
                </Text>
                <Text>
                  {q.text}{" "}
                  <Text style={s.marks}>[{q.marks} Marks]</Text>
                </Text>
              </View>
            ))}
          </View>
        ))}

        <Text style={s.endText}>End of Question Paper</Text>

        {/* Answer Key */}
        {paper.answerKey?.length > 0 && (
          <View break>
            <View style={s.hr} />
            <Text style={s.akTitle}>Answer Key:</Text>
            {paper.answerKey.map((ak) => (
              <View key={ak.number} style={s.akItem}>
                <Text>
                  <Text style={s.bold}>{ak.number}.</Text> {ak.answer}
                </Text>
              </View>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
}
