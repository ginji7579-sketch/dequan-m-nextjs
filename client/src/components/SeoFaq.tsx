// SEO/GEO/AEO 問答區塊：寫在現有頁面下方，問題當標題、第一句先給答案，
// 讓 Google 與 AI 搜尋看得懂公司、服務與真實價格。版型沿用深墨綠＋古銅金。
export default function SeoFaq({
  title,
  intro,
  faqs,
  links = [],
}: {
  title: string;
  intro: string;
  faqs: [string, string][];
  links?: [string, string][];
}) {
  return (
    <section className="container mx-auto px-4 py-6 sm:py-8">
      <article className="mx-auto max-w-4xl rounded-2xl border border-[#C9A86A]/40 bg-[#0B1F1C] p-6 sm:p-8">
        <h2 className="text-2xl font-extrabold text-[#F5F1E8] sm:text-3xl">{title}</h2>
        <p className="mt-4 text-base leading-loose text-[#D8E2DA]">{intro}</p>
        <h3 className="mt-8 text-xl font-bold text-[#C9A86A]">常見問題</h3>
        <div className="mt-3 space-y-4 text-base leading-loose text-[#D8E2DA]">
          {faqs.map(([q, a]) => (
            <p key={q}>
              <strong className="text-[#F5F1E8]">{q}</strong>
              <br />
              {a}
            </p>
          ))}
        </div>
        {links.length > 0 && (
          <p className="mt-6 text-base leading-loose text-[#D8E2DA]">
            {links.map(([label, href], i) => (
              <span key={href}>
                {i > 0 ? '・' : ''}
                <a href={href} className="font-bold text-[#C9A86A] underline">
                  {label}
                </a>
              </span>
            ))}
            ，不確定點左下角 LINE 問我們。
          </p>
        )}
      </article>
    </section>
  );
}
