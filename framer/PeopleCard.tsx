import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

type Preferences = {
  favoriteFood: string
  coffee: string
  cannotEat: string
  music: string
  extra: string
}

type CardState = {
  name: string
  title: string
  birthday: string
  age: string
  phone: string
  email: string
  company: string
  team: string
  position: string
  personalityMemo: string
  caution: string
  memo: string
  mbti: string[]
  preferences: Preferences
}

const MBTI = ["E", "I", "S", "N", "T", "F", "J", "P"]

function calcAge(birthday: string) {
  if (!birthday) return ""
  const birth = new Date(birthday)
  if (Number.isNaN(birth.getTime())) return ""
  const now = new Date()
  let age = now.getFullYear() - birth.getFullYear()
  const beforeBirthday =
    now.getMonth() < birth.getMonth() ||
    (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())
  if (beforeBirthday) age -= 1
  return String(Math.max(age, 0))
}

function inferBirthday(ageValue: string) {
  const age = Number(ageValue)
  if (!Number.isFinite(age) || age < 0) return ""
  const now = new Date()
  const yyyy = now.getFullYear() - Math.floor(age)
  const mm = String(now.getMonth() + 1).padStart(2, "0")
  const dd = String(now.getDate()).padStart(2, "0")
  return `${yyyy}-${mm}-${dd}`
}

export function PeopleCard(props: {
  title: string
  accentColor: string
  cardRadius: number
}) {
  const [editable, setEditable] = React.useState(false)
  const [openCompany, setOpenCompany] = React.useState(false)
  const [openPreferences, setOpenPreferences] = React.useState(false)
  const [otherContacts, setOtherContacts] = React.useState<string[]>([])
  const [state, setState] = React.useState<CardState>({
    name: "",
    title: "",
    birthday: "",
    age: "",
    phone: "",
    email: "",
    company: "",
    team: "",
    position: "",
    personalityMemo: "",
    caution: "",
    memo: "",
    mbti: [],
    preferences: {
      favoriteFood: "",
      coffee: "",
      cannotEat: "",
      music: "",
      extra: "",
    },
  })

  const update = (key: keyof CardState, value: string) => {
    if (!editable) return
    setState((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <div style={{ ...styles.shell, ["--accent" as string]: props.accentColor } as React.CSSProperties}>
      <div style={styles.header}>
        <div>
          <div style={styles.eyebrow}>People Notebook</div>
          <h2 style={styles.title}>{props.title}</h2>
        </div>
        <button style={styles.button} onClick={() => setEditable((v) => !v)}>
          {editable ? "편집 잠금" : "편집 활성화"}
        </button>
      </div>

      <div style={{ ...styles.banner, background: editable ? "#ecfdf5" : "#eef2ff" }}>
        {editable
          ? "편집 모드입니다. 값을 입력한 뒤 잠금으로 전환하세요."
          : "읽기 전용 상태입니다. 편집 활성화를 누르면 수정할 수 있어요."}
      </div>

      <div style={{ ...styles.card, borderRadius: props.cardRadius }}>
        <Input label="이름" value={state.name} disabled={!editable} onChange={(v) => update("name", v)} />
        <Input label="호칭" value={state.title} disabled={!editable} onChange={(v) => update("title", v)} />
        <Input
          label="생일"
          type="date"
          value={state.birthday}
          disabled={!editable}
          onChange={(v) => {
            if (!editable) return
            setState((prev) => ({ ...prev, birthday: v, age: calcAge(v) }))
          }}
        />
        <Input
          label="나이"
          type="number"
          value={state.age}
          disabled={!editable}
          onChange={(v) => {
            if (!editable) return
            const birthday = v ? inferBirthday(v) : ""
            setState((prev) => ({ ...prev, age: v, birthday: birthday || prev.birthday }))
          }}
        />
        <Input label="전화번호" value={state.phone} disabled={!editable} onChange={(v) => update("phone", v)} />
        <Input label="이메일" value={state.email} disabled={!editable} onChange={(v) => update("email", v)} />

        <button style={styles.textButton} onClick={() => setOpenCompany((v) => !v)}>
          회사/조직 정보 {openCompany ? "닫기" : "열기"}
        </button>
        {openCompany && (
          <>
            <Input label="직급" value={state.position} disabled={!editable} onChange={(v) => update("position", v)} />
            <Input label="회사명" value={state.company} disabled={!editable} onChange={(v) => update("company", v)} />
            <Input label="팀명" value={state.team} disabled={!editable} onChange={(v) => update("team", v)} />
          </>
        )}

        <div>
          <div style={styles.label}>기타 연락처</div>
          {otherContacts.map((v, i) => (
            <div key={i} style={styles.row}>
              <input
                style={styles.input}
                disabled={!editable}
                value={v}
                onChange={(e) => {
                  if (!editable) return
                  setOtherContacts((prev) => prev.map((item, idx) => (idx === i ? e.target.value : item)))
                }}
              />
              <button
                style={styles.smallButton}
                disabled={!editable}
                onClick={() => {
                  if (!editable) return
                  setOtherContacts((prev) => prev.filter((_, idx) => idx !== i))
                }}
              >
                삭제
              </button>
            </div>
          ))}
          <button
            style={styles.textButton}
            disabled={!editable}
            onClick={() => editable && setOtherContacts((prev) => [...prev, ""])}
          >
            + 연락처 추가
          </button>
        </div>

        <div>
          <div style={styles.label}>MBTI 키워드</div>
          <div style={styles.mbtiWrap}>
            {MBTI.map((m) => (
              <label key={m} style={styles.mbtiItem}>
                <input
                  type="checkbox"
                  disabled={!editable}
                  checked={state.mbti.includes(m)}
                  onChange={(e) => {
                    if (!editable) return
                    setState((prev) => ({
                      ...prev,
                      mbti: e.target.checked ? [...prev.mbti, m] : prev.mbti.filter((v) => v !== m),
                    }))
                  }}
                />
                {m}
              </label>
            ))}
          </div>
        </div>

        <TextArea label="성격 분석 메모" value={state.personalityMemo} disabled={!editable} onChange={(v) => update("personalityMemo", v)} />
        <TextArea label="주의할 점" value={state.caution} disabled={!editable} onChange={(v) => update("caution", v)} />
        <TextArea label="자유 메모" value={state.memo} disabled={!editable} onChange={(v) => update("memo", v)} />

        <button style={styles.textButton} onClick={() => setOpenPreferences((v) => !v)}>
          호불호/취향 {openPreferences ? "닫기" : "열기"}
        </button>
        {openPreferences && (
          <>
            <Input
              label="좋아하는 음식"
              value={state.preferences.favoriteFood}
              disabled={!editable}
              onChange={(v) => editable && setState((p) => ({ ...p, preferences: { ...p.preferences, favoriteFood: v } }))}
            />
            <Input
              label="커피"
              value={state.preferences.coffee}
              disabled={!editable}
              onChange={(v) => editable && setState((p) => ({ ...p, preferences: { ...p.preferences, coffee: v } }))}
            />
            <Input
              label="못 먹는 것"
              value={state.preferences.cannotEat}
              disabled={!editable}
              onChange={(v) => editable && setState((p) => ({ ...p, preferences: { ...p.preferences, cannotEat: v } }))}
            />
            <Input
              label="음악 취향"
              value={state.preferences.music}
              disabled={!editable}
              onChange={(v) => editable && setState((p) => ({ ...p, preferences: { ...p.preferences, music: v } }))}
            />
          </>
        )}
      </div>
    </div>
  )
}

function Input(props: {
  label: string
  value: string
  disabled: boolean
  onChange: (v: string) => void
  type?: string
}) {
  return (
    <label style={styles.labelWrap}>
      <span style={styles.label}>{props.label}</span>
      <input
        type={props.type || "text"}
        style={{ ...styles.input, opacity: props.disabled ? 0.7 : 1 }}
        value={props.value}
        disabled={props.disabled}
        onChange={(e) => props.onChange(e.target.value)}
      />
    </label>
  )
}

function TextArea(props: {
  label: string
  value: string
  disabled: boolean
  onChange: (v: string) => void
}) {
  return (
    <label style={styles.labelWrap}>
      <span style={styles.label}>{props.label}</span>
      <textarea
        style={{ ...styles.input, minHeight: 88, opacity: props.disabled ? 0.7 : 1 }}
        value={props.value}
        disabled={props.disabled}
        onChange={(e) => props.onChange(e.target.value)}
      />
    </label>
  )
}

const styles: Record<string, React.CSSProperties> = {
  shell: {
    width: "100%",
    minHeight: "100%",
    background: "#f7f8fc",
    padding: 16,
    fontFamily: "Inter, Pretendard, sans-serif",
    color: "#111827",
  },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 10 },
  eyebrow: { fontSize: 12, color: "#6b7280", letterSpacing: 0.4 },
  title: { margin: "4px 0 0", fontSize: 26 },
  banner: { borderRadius: 10, padding: "10px 12px", marginBottom: 12, fontSize: 13, fontWeight: 600 },
  card: { background: "white", border: "1px solid #e5e7eb", padding: 14, display: "grid", gap: 10 },
  labelWrap: { display: "grid", gap: 4 },
  label: { fontSize: 12, color: "#4b5563", fontWeight: 600 },
  input: { width: "100%", border: "1px solid #d1d5db", borderRadius: 10, padding: "8px 10px", fontSize: 14 },
  button: {
    border: "none",
    background: "var(--accent)",
    color: "white",
    borderRadius: 999,
    padding: "9px 14px",
    cursor: "pointer",
    fontWeight: 700,
  },
  textButton: { border: "none", background: "transparent", color: "#1d4ed8", textAlign: "left", padding: 0, cursor: "pointer" },
  row: { display: "grid", gridTemplateColumns: "1fr auto", gap: 8, marginBottom: 6 },
  smallButton: { border: "1px solid #d1d5db", background: "white", borderRadius: 8, padding: "0 10px" },
  mbtiWrap: { display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 6 },
  mbtiItem: { display: "flex", alignItems: "center", gap: 6, fontSize: 13, border: "1px solid #e5e7eb", borderRadius: 8, padding: "6px 8px" },
}

PeopleCard.defaultProps = {
  title: "인물 카드",
  accentColor: "#2563eb",
  cardRadius: 16,
}

addPropertyControls(PeopleCard, {
  title: { type: ControlType.String, title: "Title" },
  accentColor: { type: ControlType.Color, title: "Accent" },
  cardRadius: { type: ControlType.Number, title: "Radius", min: 8, max: 32, unit: "px" },
})

export default PeopleCard
