/*
 * 발표 정보·주소·코드를 모아 둔 파일. 발표 직전에 값이 바뀌어도 이 파일만 고치면 됩니다.
 * - 비워 둔 값("")은 화면에서 "준비 중"으로 보입니다.
 * - 일시·시간·장소·소속·연락처처럼 data-hide-empty 가 붙은 줄은 비우면 줄째로 숨겨집니다.
 */

// 실습에 쓰는 책장 코드. 바뀌면 이 한 줄만 고칩니다 (QR, 주소, 화면의 코드가 함께 바뀝니다)
var SHELF_CODE = "GEO-2026-3JT5";

window.SITE = {
  // 발표 정보
  talk: {
    title: "우리 반 탐구가 한 책장에: 생성형 AI로 만들고 함께 읽는 과학 탐구 결과물", // 쌍점(:) 뒤는 표지에서 부제로
    subtitle: "학생이 생성형 AI와 함께 만든 탐구 결과물을 우리 반 책장에 모아 서로 읽고 배우는 과학 수업 이야기", // 표지 제목 아래 한 줄. 비우면 숨김
    event: "AI로 과학 수업의 판을 바꾸다", // 표지 맨 윗줄. 행사 이름을 알게 되면 바꿉니다 (지금은 세션 이름)
    track: "세션 6 과학", // 윗줄 옆 작은 꼬리표. 비우면 숨김
    date: "", // 일시. 비우면 표지에서 숨김
    time: "16:00~17:00", // 세션 시간
    room: "8층 수피아2홀", // 장소. 비우면 표지에서 숨김
    speaker: "알파카쌤 조승호",
    org: "서울 거원중학교",
    contact: "", // 마지막 장면의 연락처. 비우면 숨김
    closingLine: "우리 반 모두의 탐구가 한 책장에 모이고,\n친구의 탐구를 읽으며 다시 배웁니다", // 맺음말. \n 은 줄바꿈
    siteUrl: "https://raph-alpaca.github.io/shelf-talk/" // 배포한 주소. 마지막 장면의 QR이 이 주소로 만들어집니다
  },

  // 화면에 쓰는 낱말
  labels: {
    part: "부",
    opening: "여는 장면",
    closing: "마무리",
    etcLinks: "함께 본 자료"
  },

  // 부 구성. 표지의 책등, 오늘의 순서, 부 여는 장면, 맺음말 띠, 진행 표시에 쓰입니다
  parts: [
    {
      name: "만들기",
      meta: "1~3차시",
      desc: "학생 모둠이 생성형 AI와 함께 과학 원리를 담은 탐구 결과물을 만들고 고칩니다",
      from: "기획, 집필, 편집과 교정",
      takeaway: "학생은 독자가 아니라 저자입니다"
    },
    {
      name: "모으기",
      meta: "4차시",
      desc: "출판 의뢰를 보내고, 선생님이 승인하면 우리 반 책장에 꽂힙니다",
      from: "출간",
      takeaway: "승인하면 우리 반 책장에 꽂힙니다"
    },
    {
      name: "함께 읽기",
      meta: "5차시",
      desc: "친구의 책을 직접 조작하고, 개념을 근거로 리뷰를 남깁니다",
      from: "북 페어",
      takeaway: "친구의 책을 읽고 근거 있는 리뷰를 남깁니다"
    },
    {
      name: "직접 해 보기",
      meta: "실습",
      desc: "학생이 되어 책장에 들어가 보고, 선생님 화면도 둘러봅니다",
      from: "노트북, 태블릿, 휴대폰",
      takeaway: "이제 선생님이 학생이 되어 봅니다"
    }
  ],

  // 실습 장면에 크게 보이는 주소와 코드
  practice: {
    shelfHost: "sci-shelf.netlify.app/c/",
    shelfCode: SHELF_CODE
  },

  // 단추가 여는 바깥 주소. index.html 에서 data-href="links.이름" 으로 씁니다
  links: {
    trainingShelf: "https://sci-shelf.netlify.app/c/" + SHELF_CODE, // 실습용 책장 (QR이 이 주소입니다)
    studentSite: "https://sci-shelf.netlify.app/", // 학생 책장 사이트 (책장 코드를 넣는 첫 화면)
    teacherSite: "https://sci-teacher.netlify.app/", // 선생님 화면
    previewShelf: "https://sci-shelf.netlify.app/shelf.html?code=DEMO-2026-BOOK&demo=1", // 미리보기 책장 (학생 화면 연습용)
    tour: "https://sci-teacher.netlify.app/teacher.html?demo=1&tour=1" // 둘러보기 (선생님 화면 연습용)
  },

  // site/media 안의 파일 이름 (영상, 책자 PDF). 이 폴더는 GitHub에 올리지 않습니다
  media: {
    lessonVideo: "11.17. 송례중 공개 수업 영상.mp4",
    teacherBook: "교사용 책자(수정본).pdf", // 발표 노트북에서만 "펼쳐 보기"로 열립니다
    studentBook: "학생용 책자(수정본).pdf"
  },

  // 복습 모드에서 PDF 내려받기 허용: "예" 또는 "아니오". "예"면 site/files/ 에 그 파일을 넣습니다
  downloads: {
    teacherBook: "아니오", // site/files/teacher-book.pdf
    studentBook: "아니오" // site/files/student-book.pdf
  }
};
