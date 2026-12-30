import Header from "@/components/Header";
import SeoFaq from "@/components/SeoFaq";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";

// 團購主招募頁：分潤 10%、連結追蹤 30 天、商家收到匯款後直接結算。
const steps = [
  { n: "1", title: "拿到專屬連結", lines: ["加官方 LINE 申請", "德全幫你開專屬代碼"] },
  { n: "2", title: "分享給客人", lines: ["貼群組、限動、貼文", "客人直接在官網付款"] },
  { n: "3", title: "領分潤", lines: ["已付款訂單自動記錄", "商家收到匯款後直接結算"] },
];

const eligible = [
  ["一頁式網站", "NT$1,000", "NT$100"],
  ["形象網站", "NT$2,000", "NT$200"],
  ["形象網站島", "NT$3,000", "NT$300"],
  ["部落格網站", "NT$2,000", "NT$200"],
  ["特殊功能網站", "NT$2,000", "NT$200"],
  ["購物網站", "NT$10,000", "NT$1,000"],
  ["定版式購物網站", "NT$10,000", "NT$1,000"],
  ["新聞稿撰寫", "NT$3,000", "NT$300"],
  ["新聞稿刊登", "NT$6,000 起", "NT$600 起"],
];

export default function PartnerPage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#0B1F1C", color: "#F3EAD8" }}>
      <Header />
      <CartDrawer />
      <main className="container mx-auto px-4 max-w-6xl pt-28 md:pt-36 pb-16">
        <p className="text-sm tracking-widest mb-3" style={{ color: "#C9A86A" }}>團購主招募</p>
        <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-4">分享連結，就能分潤</h1>
        <p className="text-base md:text-lg mb-10" style={{ color: "#CFC6B2" }}>
          不用囤貨、不用先付費。客人點你的專屬連結下單，付款成功就記在你名下，商家確認收到匯款後，分潤直接結算匯給你。
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {steps.map((s) => (
            <section
              key={s.n}
              className="rounded-2xl p-6"
              style={{ backgroundColor: "#0F2A26", border: "1px solid rgba(201,168,106,0.55)" }}
            >
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mb-4"
                style={{ backgroundColor: "#C9A86A", color: "#0B1F1C" }}
              >
                {s.n}
              </div>
              <h2 className="text-xl font-bold mb-2">{s.title}</h2>
              {s.lines.map((line) => (
                <p key={line} style={{ color: "#CFC6B2" }}>{line}</p>
              ))}
            </section>
          ))}
        </div>

        <section className="rounded-2xl p-6 mb-6" style={{ backgroundColor: "#14332E" }}>
          <h2 className="text-lg font-bold mb-3" style={{ color: "#C9A86A" }}>分潤 10%，這樣算</h2>
          <p className="text-lg mb-2">只有網站架設與新聞稿參加分潤計劃，其他服務不參與。</p>
          <p className="text-lg mb-4">形象網站島 NT$3,000 × 10% ＝ 你的分潤 NT$300</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm md:text-base">
              <thead>
                <tr style={{ color: "#C9A86A" }}>
                  <th className="py-2 pr-4 font-medium">參加商品</th>
                  <th className="py-2 pr-4 font-medium">售價</th>
                  <th className="py-2 font-medium">你的分潤（10%）</th>
                </tr>
              </thead>
              <tbody>
                {eligible.map(([name, price, cut]) => (
                  <tr key={name} style={{ borderTop: "1px solid rgba(243,234,216,0.15)" }}>
                    <td className="py-2 pr-4">{name}</td>
                    <td className="py-2 pr-4">{price}</td>
                    <td className="py-2">{cut}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm mt-4" style={{ color: "#CFC6B2" }}>
            分潤範圍：網站架設、新聞稿。其他服務不參與分潤計劃。分潤依客人實付金額計算，未付款、取消、退款不算。
          </p>
        </section>

        <section className="rounded-2xl p-6 mb-10" style={{ backgroundColor: "#0F2A26", border: "1px solid rgba(201,168,106,0.35)" }}>
          <h2 className="text-lg font-bold mb-3" style={{ color: "#C9A86A" }}>制度說明</h2>
          <ul className="space-y-2" style={{ color: "#E8DFC9" }}>
            <li>・專屬連結長這樣：dequan-m.com/?ref=你的代碼，也可以直接連商品頁。</li>
            <li>・客人點連結後 30 天內下單都記在你名下，以最後點的連結為準，客人不用輸入代碼。</li>
            <li>・客人付款完成、商家確認收到匯款後，分潤直接結算匯給你。</li>
            <li>・自己買自己、刷單不算分潤；結算後退款的訂單，於下一筆分潤扣回。</li>
            <li>・申請時請提供姓名、LINE 與匯款帳戶，德全確認後幫你開代碼。</li>
          </ul>
        </section>

        <a
          href="https://line.me/R/ti/p/@068udryk"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded-full px-10 py-4 text-lg font-bold w-full md:w-auto"
          style={{ backgroundColor: "#35B5AC", color: "#06231F" }}
        >
          加官方 LINE 申請
        </a>
        <p className="text-sm mt-4" style={{ color: "#9FB3AA" }}>官方 LINE @068udryk，說想當團購主就可以。</p>
        <p className="text-sm mt-6">
          已是團購主？{" "}
          <a href="/partner/admin" className="font-bold underline" style={{ color: "#C9A86A" }}>
            進團購主分潤後台
          </a>
          ，看你的連結、訂單與分潤。
        </p>
        <SeoFaq
          title="團購主分潤怎麼申請？"
          intro="德全有限公司團購主分潤 10%，分享專屬連結，客人付款完成、商家確認收到匯款後直接結算。只有網站架設與新聞稿參加分潤計劃，其他服務不參與。"
          faqs={[
            ['分潤幾成？', '10%，依參加商品實付金額計算，未付款、取消、退款不算。'],
            ['怎麼申請？', '點左下角 LINE 聯絡我們，提供姓名、LINE 與匯款帳戶，確認後幫你開專屬代碼。'],
            ['連結有效多久？', '客人點連結後 30 天內下單都記在你名下，以最後點的連結為準。'],
          ]}
          links={[['形象網站島 NT$3,000', '/website-pricing/island'], ['新聞稿刊登', '/media-marketing-pricing/pressrelease-media']]}
        />
      </main>
      <Footer />
    </div>
  );
}
