import SearchView from "@/components/SearchView";

export default function SearchPage() {
  return (
    <main className="page">
      <h1 className="page-title">搜索</h1>
      <p className="page-sub">看到说明牌上感兴趣的名字,随手搜一下。</p>
      <SearchView />
    </main>
  );
}
