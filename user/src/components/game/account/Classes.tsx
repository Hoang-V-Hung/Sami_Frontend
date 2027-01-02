import type { Household } from "@shared/family";
import type { ClassWork } from "@shared/services";
import { familyRequest } from "../../../lib/api/family";
import type { StoryCard } from "../library/stories";
import { Icon } from "../ui/Icon";
import { Button } from "../ui/Controls";
import { useResource } from "../ui/useResource";
import { ResourceState } from "../ui/ResourceState";

export default function Classes({
  account,
  cards,
  open,
  start,
  enabled,
}: {
  account: Household;
  cards: StoryCard[];
  open: (card: StoryCard) => void;
  start: (card: StoryCard) => void;
  enabled: boolean;
}) {
  const { data, busy, error, load } = useResource<ClassWork[]>(
    familyRequest,
    "classes",
  );
  const children =
    account.role === "parent"
      ? account.children.filter((c) => c.consent && !c.deletion)
      : [];
  return (
    <div className="family-form">
      <ResourceState busy={busy} error={error} retry={() => void load()} />
      {enabled &&
        account.role === "parent" &&
        (children.length ? (
          <details className="family-unit" open={!data?.length}>
            <summary>Tham gia lớp bằng mã mời</summary>
            <div className="guided-form">
              <aside>
                <Icon name="people" size={32} />
                <h3>Cùng con vào lớp</h3>
                <p>
                  Chọn hồ sơ của con rồi nhập mã gồm 12 ký tự do trường cung
                  cấp.
                </p>
              </aside>
              <form
                className="family-form"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const values = new FormData(form);
                  if (
                    await load("", "POST", {
                      child: values.get("child"),
                      code: String(values.get("code")).trim().toUpperCase(),
                      agree: values.has("agree"),
                    })
                  )
                    form.reset();
                }}
              >
                <label>
                  Hồ sơ con
                  <select name="child">
                    {children.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Mã lớp
                  <input
                    required
                    name="code"
                    minLength={12}
                    maxLength={12}
                    autoComplete="off"
                  />
                </label>
                <label className="check-row">
                  <input type="checkbox" required name="agree" />
                  Tôi đồng ý cho con tham gia và tính lượt hoàn thành trong báo
                  cáo tổng hợp. Con có thể rời lớp bất kỳ lúc nào.
                </label>
                <button className="btn primary" disabled={busy}>
                  Tham gia lớp
                </button>
              </form>
            </div>
          </details>
        ) : (
          <p>Tạo hồ sơ con và xác nhận đồng ý trước khi tham gia lớp.</p>
        ))}
      {!enabled && <p>Đang tạm ngừng hoạt động lớp. Bạn vẫn có thể rời lớp.</p>}
      {data && !data.length && <p>Bạn chưa tham gia lớp nào.</p>}
      {data?.map((row) => (
        <section key={row.id} className="family-unit">
          <p className="kicker">{row.school}</p>
          <h3>
            {row.name} {children.find((c) => c.id === row.owner_id)?.name}
          </h3>
          {row.lessons.map((lesson) => {
            const card = cards.find((c) => c.id === lesson.id);
            return (
              card && (
                <div className="family-inline" key={lesson.id}>
                  <Button icon="play" onClick={() => start(card)}>
                    {lesson.title}
                  </Button>
                  {lesson.guide && account.role === "parent" && (
                    <Button kind="outline" onClick={() => open(card)}>
                      Gợi ý cùng con
                    </Button>
                  )}
                </div>
              )
            );
          })}
          {!row.lessons.length && <p>Chưa có truyện phù hợp đang mở.</p>}
          <details>
            <summary>Rời lớp</summary>
            <p>Bạn sẽ dừng nhận truyện từ lớp này.</p>
            <Button
              disabled={busy}
              kind="outline"
              onClick={() => void load("/" + row.id + "/leave", "PUT", {})}
            >
              Xác nhận rời lớp
            </Button>
          </details>
        </section>
      ))}
    </div>
  );
}
