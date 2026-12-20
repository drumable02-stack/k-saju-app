import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import {
  attend,
  localDay,
  themeLevel,
  distribution,
  demo,
  friendLink,
  displayName,
  invitation,
  relation,
  partnerStem,
  portraitAge,
  matchScore,
  menuIds,
  reelTopics,
  gated,
} from "../src/features.ts";
import { languages, readings } from "../src/words.ts";
import { months } from "../src/chart.ts";
const copy = JSON.parse(readFileSync("src/extra.json", "utf8"));
test("출석은 현지 날짜에 한 번, 3일과 7일 프레임은 연속 기록 초기화 후에도 유지", () => {
  let day = localDay(new Date(2026, 11, 31, 23, 59));
  let visit = attend(undefined, day);
  visit.vote = 1;
  assert.equal(attend(visit, day).vote, 1);
  assert.equal(localDay(new Date(2027, 0, 1)), day + 1);
  for (let i = 1; i < 7; i++) {
    visit = attend(visit, day + i);
    assert.equal(visit.vote, undefined);
    assert.equal(themeLevel(visit.longest), i >= 6 ? 2 : i >= 2 ? 1 : 0);
  }
  const back = attend(visit, day + 9);
  assert.equal(back.streak, 1);
  assert.equal(themeLevel(back.longest), 2);
});
test("투표와 데모 통계는 항상 100%, 재투표는 중복 누적되지 않음", async () => {
  for (let d = 20200; d < 20240; d++) {
    const stats = await demo.world(d);
    assert.equal(stats.length, 5);
    const yes = await demo.poll(d, 0),
      no = await demo.poll(d, 1);
    assert.ok(yes[0] > no[0]);
    assert.deepEqual(await demo.poll(d, 0), yes);
    for (const list of [stats, yes, no])
      assert.equal(
        list.reduce((a, b) => a + b),
        100,
      );
  }
  assert.equal(
    distribution([1, 1, 1]).reduce((a, b) => a + b),
    100,
  );
});
test("친구 링크는 이름과 일간만 포함하고 잘못된 링크, 생일 대체 이름을 거른다", () => {
  const profile = { name: "서윤 & José #한글", date: "1989-01-13" };
  const url = new URL(friendLink(profile, 8));
  assert.equal(url.protocol, "sajumoa:");
  assert.deepEqual([...url.searchParams.keys()], ["friend", "stem"]);
  assert.deepEqual(
    invitation(url.searchParams.get("friend"), url.searchParams.get("stem")),
    { name: profile.name, id: 8 },
  );
  assert.equal(displayName({ ...profile, name: profile.date }), "K-Saju");
  assert.ok(!url.href.includes(profile.date));
  for (const bad of ["-1", "10", "NaN", "", undefined, ["2"]])
    assert.equal(invitation("name", bad), null);
  assert.doesNotThrow(() =>
    friendLink({ ...profile, name: "a".repeat(29) + "😇" }, 2),
  );
});
test("광고 실패 또는 미완료 시 영상 생성 없음, 완료당 한 번만 생성", async () => {
  let generated = 0;
  const render = async () => ++generated;
  for (const earned of [false, null, undefined, "true"])
    assert.equal(await gated(async () => earned, render), null);
  await assert.rejects(
    gated(async () => {
      throw Error("ad unavailable");
    }, render),
  );
  assert.equal(generated, 0);
  assert.equal(await gated(async () => true, render), 1);
  assert.equal(generated, 1);
  assert.equal(new Set(reelTopics).size, 5);
  assert.equal(new Set(menuIds).size, 8);
});
test("9개 언어의 문구, 캐릭터, 제안과 투표가 모두 채워져 있음", () => {
  for (const [i, l] of languages.entries()) {
    const row = copy[l];
    assert.equal(row.ui.length, 46);
    assert.ok(
      row.ui[36].includes("{e}") &&
        row.ui[37].includes("{name}") &&
        row.ui[37].includes("{type}"),
    );
    for (const [name, list] of Object.entries(row)) {
      if (name !== "ui")
        assert.equal(list.length, ["friends", "work"].includes(name) ? 3 : 5);
      assert.ok(list.every((v) => v.trim()));
    }
    for (const trait of readings[i].slice(0, 10))
      assert.equal(trait.split(/ · |・/).length, 2);
  }
  assert.deepEqual(copy.en.keywords, [
    "Growth",
    "Spark",
    "Stability",
    "Precision",
    "Intuition",
  ]);
  assert.doesNotMatch(JSON.stringify(copy.ko), /습니다|입니다/);
});
test("출생 연도로 연령대 경계를 판정해요", () => {
  for (const [age, group] of [
    [0, "t"],
    [19, "t"],
    [20, "y"],
    [29, "y"],
    [30, "m"],
    [49, "m"],
    [50, "s"],
    [69, "s"],
    [70, "e"],
    [90, "e"],
  ])
    assert.equal(portraitAge(2026 - age, 2026), group);
});
test("연령대별 오행과 성별 순서에 맞는 WebP 300장을 사용해요", () => {
  const manifest = readFileSync("src/portraits.ts", "utf8");
  const paths = [...manifest.matchAll(/require\("\.\.\/(.*?)"\)/g)].map(
    (m) => m[1],
  );
  let bytes = 0;
  const unique = new Set();
  for (const age of "tymse")
    for (const element of ["wood", "fire", "earth", "metal", "water"])
      for (const gender of "fm")
        for (const suffix of ["", "-v2", "-v3", "-v4", "-v5", "-v6"]) {
          const path = `assets/characters-v2/el-${element}-${gender}-${age}${suffix}.webp`;
          assert.equal(paths.shift(), path);
          assert.equal(readFileSync(path).toString("ascii", 8, 12), "WEBP");
          unique.add(path);
          bytes += statSync(path).size;
        }
  assert.deepEqual(paths, ["assets/optimized/sage-reel-bg.webp"]);
  assert.equal(unique.size, 300);
  assert.ok(bytes < 21 * 1024 * 1024);
});
test("보완 일간은 본인과 다른 기운, 궁합 모드별 가중치와 월별 흐름", () => {
  for (let id = 0; id < 10; id++) {
    const mate = partnerStem(id, [1, 0, 3, 1, 3]);
    assert.notEqual(id >> 1, mate >> 1);
    assert.ok(mate >= 0 && mate < 10);
    if (id >> 1 !== 1) assert.equal(mate >> 1, 1);
    assert.equal(relation(id, id), 0);
  }
  const scores = [100, 90, 50, 60];
  assert.equal(matchScore(scores, 0), 75);
  assert.ok(matchScore(scores, 1) > matchScore(scores, 2));
  assert.equal(months(2026).length, 12);
  assert.equal(new Set(months(2026)).size, 10);
});
