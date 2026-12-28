const T = 'Một chỗ ngồi trong nhóm'
const opts = {
  minh: [
    'Nói mình thấy buồn và hỏi xem có thể tham gia không.',
    'Tìm một nhóm khác hoặc nhờ cô giáo hỗ trợ.',
    'Im lặng và đứng một mình.',
  ],
  an: [
    'Nói rằng mình không muốn Minh tham gia rồi tiếp tục làm bài.',
    'Xin lỗi, hỏi cả nhóm cách để Minh tham gia.',
    'Hỏi cô giáo cách chia nhóm công bằng hơn.',
  ],
}
const effects = {
  minh: [
    'Minh nói rõ cảm xúc. Một bạn lắng nghe. Minh vẫn có thể tìm sự hỗ trợ nếu nhóm không tôn trọng bạn.',
    'Minh tìm cô giáo và được hỗ trợ tham gia một nhóm khác. Tìm trợ giúp là một cách bảo vệ bản thân.',
    'Minh vẫn thấy buồn. Bạn không có lỗi vì bị gạt ra ngoài và có thể tìm một người lớn đáng tin cậy.',
  ],
  an: [
    'Minh có thể cảm thấy bị tổn thương. An vẫn có thể dừng lại, lắng nghe và sửa cách cư xử.',
    'An xin lỗi và lắng nghe. Nhóm tìm cách để mọi người cùng đóng góp. Minh có quyền chọn tham gia hay không.',
    'Cô giáo giúp cả lớp chia nhóm để mọi người có cơ hội tham gia. An có thể xin lỗi nếu đã làm Minh buồn.',
  ],
}
const guides = [
  'Hôm nay có một câu chuyện về một bạn bị gạt ra khỏi nhóm. Con có muốn nói về câu chuyện đó không?',
  'Theo con, Minh có thể cảm thấy thế nào? Nếu một bạn muốn giúp Minh thì bạn ấy có thể làm gì?',
  'Nếu con hoặc một người bạn gặp chuyện như vậy, có ai mà con tin tưởng để tìm giúp đỡ không?',
]
const spokenLines = [
  ['Trong lớp', 'Cô giáo chia lớp thành các nhóm làm áp phích. Minh bước tới chỗ An và các bạn.', -1],
  ['Minh', 'Mình tham gia cùng được không?', 0],
  ['An', 'Nhóm này không cần bạn đâu.', 1],
]
const bookTitle = 'Chiếc ghế xanh'
const bookSummary =
  'Cả lớp vẽ bản đồ đón học sinh mới. Minh có một bức vẽ rất hợp với tấm bản đồ. An đang nhìn đồng hồ. Rồi một câu nói làm cả bàn im bặt.'
const bookGuide = [
  'Bố mẹ cứ nhớ mãi chiếc ghế dưới gốc phượng. Con có muốn nói về một đoạn trong truyện không? Để lúc khác cũng được.',
  'Khi Minh gấp sổ lại, con đoán Minh muốn điều gì? Nếu nhìn từ phía An, con có thấy thêm điều gì không?',
  'Nếu một bạn muốn được giúp, con nghĩ ai có thể ngồi lại với bạn ấy? Lúc con cần, bố mẹ có thể lắng nghe hoặc cùng con tìm người hỗ trợ.',
]
const bookNames = { minh: 'Minh', an: 'An' }
const chapters = ['Chiếc ghế trống', 'Trang sổ gấp lại', 'Chỗ của mỗi người']
const bio = {
  minh: [
    'Mình thích vẽ. Khi khó nói, mình hay vẽ điều muốn kể vào sổ.',
    'Mình cần một chút thời gian. Mình muốn tự quyết xem ai được xem trang này.',
    'Mình muốn góp phần theo cách mình thấy dễ chịu. Liệu mình có phải đứng trước lớp không?',
  ],
  an: [
    'Mình thích sắp xếp công việc. Cứ gần giờ nộp là mình hay nói trước khi kịp nghĩ.',
    'Mình muốn sửa chuyện lúc nãy. Làm sao để Minh biết bạn ấy có thể từ chối?',
    'Mình muốn kịp giờ, nhưng lần này mình sẽ đợi nghe mọi người nói xong.',
  ],
}
function bookScenes(p) {
  const m = p === 'minh',
    n = -1,
    M = 0,
    A = 1,
    C = 2,
    pair = [M, A],
    mc = [M, C],
    ac = [A, C],
    arr = []
  const put = (id, title, bg, people, lines, to, type = 'talk') => {
    const s = {
      id,
      title,
      type,
      bg,
      cast: people.map((who, i) => ({
        who,
        x: people.length === 1 ? 50 : i ? 77 : 23,
        size: who === 2 ? 95 : 88,
      })),
      lines: lines.map(([who, text, inner = false]) => ({ who, text, inner })),
      question: '',
      to,
      options: [],
    }
    arr.push(s)
    return s
  }
  const question = (id, title, bg, q, answers) => {
    const s = put(
      id,
      title,
      bg,
      pair,
      [
        [
          m ? M : A,
          id === 3
            ? m
              ? 'Ủa… mình còn chưa kịp nói mình định vẽ gì.'
              : 'Lần trước nhóm nộp muộn. Nhưng sao mình lại nói là không cần Minh?'
            : id === 10
              ? m
                ? 'Mình có thể góp một phần mà vẫn giữ được bí mật chứ?'
                : 'Ai cũng đang đợi. Mình chỉ cần nói một câu thôi.'
              : m
                ? 'Có cách nào để bạn mới biết mình được chào đón nhỉ?'
                : 'Còn năm phút. Ai cũng có thể góp một điều gì đó.',
          true,
        ],
      ],
      0,
      'choice',
    )
    s.question = q
    s.options = answers.map((text, i) => ({ text, to: id + i + 1 }))
  }
  const branch = (id, title, bg, people, lines, to) => put(id, title, bg, people, lines, to, 'effect')
  put(
    1,
    'Bản đồ đón bạn mới',
    0,
    mc,
    [
      [n, 'Sáng thứ Năm. Trên bảng lớp 6B có một tờ giấy to bằng cả ô cửa sổ.'],
      [C, 'Ngày mai các bạn mới sẽ đến thăm trường. Mỗi nhóm vẽ một góc trường mình yêu thích nhé!'],
      [C, 'Cuối buổi, cô trò mình sẽ ghép các góc lại thành một tấm bản đồ.'],
      [
        n,
        'Minh mở sổ. Dưới tán phượng là chiếc ghế xanh, nơi Minh từng ngồi ăn bánh một mình ngày mới đến trường.',
      ],
    ],
    2,
  )
  put(
    2,
    'Một lời từ chối',
    0,
    pair,
    [
      [n, 'Ở bàn của An còn một chiếc ghế trống. An nhìn đồng hồ. Chỉ còn mười phút để chọn ý tưởng.'],
      [M, 'Mình tham gia cùng được không?'],
      [A, 'Nhóm này không cần bạn đâu.'],
      [n, 'Tiếng kéo cắt giấy chợt ngừng. Minh khép cuốn sổ lại.'],
    ],
    3,
  )
  question(
    3,
    'Sau câu nói ấy',
    0,
    m ? 'Minh muốn làm gì lúc này?' : 'An sẽ làm gì sau khi thấy Minh khép sổ?',
    m
      ? [
          'Nói với An rằng câu vừa rồi làm mình buồn.',
          'Xin cô Lan nói chuyện riêng.',
          'Ôm sổ về bàn, đợi mình bình tĩnh hơn.',
        ]
      : [
          'Dừng lại và xin lỗi Minh ngay tại bàn.',
          'Cúi xuống làm tiếp cho kịp giờ.',
          'Nhờ cô Lan giúp mình sửa cách chia việc.',
        ],
  )
  if (m) {
    branch(
      4,
      'Một câu nói thật',
      0,
      pair,
      [
        [M, 'Nghe cậu nói không cần mình, mình buồn đấy.'],
        [A, 'Tớ cứ nghĩ đến giờ nộp… Tớ đã nói quá lời. Tớ xin lỗi.'],
        [M, 'Cho tớ ngồi yên một lát đã.'],
        [n, 'An gật đầu và lùi ghế. Minh vẫn chưa muốn mở sổ.'],
      ],
      7,
    )
    branch(
      5,
      'Cuộc hẹn bên cửa',
      0,
      mc,
      [
        [M, 'Cô ơi, con nói riêng với cô được không ạ?'],
        [C, 'Được chứ. Con muốn ra chỗ cửa sổ hay đợi giờ ra chơi?'],
        [M, 'Ra chơi ạ. Con ngại các bạn nghe thấy.'],
        [n, 'Cô gật đầu, hẹn Minh ở ghế xanh. Minh thả lỏng tay đang nắm chặt gáy sổ.'],
      ],
      7,
    )
    branch(
      6,
      'Chờ một nhịp',
      0,
      [M],
      [
        [n, 'Minh quay về bàn, kê cuốn sổ dưới cằm. Cậu nghe tiếng đồng hồ rõ hơn cả tiếng các bạn.'],
        [M, 'Giờ mà nói, chắc mình sẽ khóc mất.', true],
        [
          n,
          'Cô Lan nhận ra Minh đang ngồi một mình. Cô đến gần và khẽ hỏi Minh có muốn ra sân cùng cô không.',
        ],
        [M, 'Cô đi với con một lát nhé.'],
      ],
      7,
    )
  } else {
    branch(
      4,
      'Nói lại cho rõ',
      0,
      pair,
      [
        [A, 'Minh ơi, câu vừa rồi của tớ làm cậu khó xử. Tớ xin lỗi.'],
        [M, 'Tớ nghe rồi. Giờ tớ muốn yên một chút.'],
        [A, 'Ừ. Tớ sẽ không hỏi thêm.'],
        [n, 'An kéo túi của mình khỏi chiếc ghế trống. Minh vẫn chọn về bàn.'],
      ],
      7,
    )
    branch(
      5,
      'Tiếng kéo lại vang lên',
      0,
      pair,
      [
        [n, 'An cúi xuống cắt nốt mũi tên. Minh trở về bàn.'],
        [A, 'Xong sớm hơn hai phút… sao mình vẫn thấy vướng thế nhỉ?', true],
        [n, 'Mũi tên vừa cắt chỉ thẳng vào khoảng trống. Cô Lan thấy Minh chưa có nhóm và đến hỏi thăm.'],
      ],
      7,
    )
    branch(
      6,
      'Nhờ cô cùng nghĩ',
      0,
      ac,
      [
        [A, 'Cô ơi, con lỡ nói nhóm không cần Minh. Con chia hết việc rồi ạ.'],
        [C, 'Cảm ơn con đã nói. Cô sẽ hỏi riêng Minh xem bạn cần gì.'],
        [C, 'Con thử xem có việc nào hai người cùng làm được nhé.'],
        [n, 'An nhìn danh sách. Một mình An đang giữ cả việc viết tên lẫn vẽ đường đi.'],
      ],
      7,
    )
  }
  put(
    7,
    'Bên ghế xanh',
    1,
    mc,
    [
      [n, 'Giờ ra chơi, ở góc sân yên tĩnh, cô Lan ngồi xuống cạnh Minh.'],
      [C, 'Lúc này con thấy an toàn ở đây chứ? Có chuyện giống hôm nay xảy ra trước đó chưa?'],
      [M, 'Ở đây thì ổn ạ. Lần đầu An nói với con như thế. Con không muốn bị hỏi trước lớp.'],
      [C, 'Cô nghe rồi. Con không có lỗi vì bị gạt ra. Cô sẽ không bắt con kể trước lớp.'],
      [M, 'Con vẫn muốn làm bản đồ. Cho con vẽ ở bàn gần cửa sổ được không ạ?'],
      [C, 'Được. Cô sẽ để giấy ở đó và lát nữa quay lại với con.'],
    ],
    8,
  )
  put(
    8,
    'Năm phút sau',
    1,
    ac,
    [
      [n, 'Khi Minh đã về lớp, cô Lan gặp riêng An ở hành lang.'],
      [C, 'Cô muốn nghe chuyện ở bàn nhóm mình. Khi Minh bước đến, con đã nghĩ gì?'],
      [A, 'Con sợ phải làm lại hết. Nhưng con đã nói như thể bạn ấy chẳng có ích gì.'],
      [C, 'Mình có thể lo trễ giờ. Lời ấy vẫn làm bạn đau. Lần tới con muốn nói thế nào?'],
      [A, 'Để tớ xem phần nào chưa xong nhé. Con có thể hỏi cả nhóm nữa ạ.'],
      [C, 'Ừ. Phần chia việc là trách nhiệm của cô nữa. Cô sẽ cùng các nhóm xem lại.'],
    ],
    9,
  )
  put(
    9,
    'Bức vẽ trong sổ',
    0,
    pair,
    [
      [
        n,
        'Gió lật tung trang sổ ở bàn cửa sổ. Dưới bức vẽ chiếc ghế là mấy dòng Minh viết trong ngày đầu đi học.',
      ],
      [n, 'Một bạn trong nhóm chỉ vào trang giấy, đề nghị chụp cả trang dán vào bản đồ cho nhanh.'],
      m
        ? [M, 'Mình thích bức vẽ. Nhưng mấy dòng bên dưới chỉ để mình đọc thôi.', true]
        : [A, 'Bức vẽ hợp quá! Khoan, hình như phía dưới có chữ riêng của Minh.', true],
    ],
    10,
  )
  question(
    10,
    'Chuyện của trang sổ',
    0,
    m ? 'Minh muốn chia sẻ đến đâu?' : 'An sẽ trả lời đề nghị của bạn thế nào?',
    m
      ? [
          'Gấp sổ, vẽ lại riêng chiếc ghế trên giấy mới.',
          'Giữ trang sổ cho mình và chỉ vẽ đường đi.',
          'Nhờ cô cho mình góp tranh sau, khi mình sẵn sàng.',
        ]
      : [
          'Đề nghị dừng lại và hỏi riêng Minh có muốn góp hình không.',
          'Đề nghị nhóm tự ra sân quan sát rồi vẽ.',
          'Gọi cả nhóm tới xem vì thấy bức vẽ rất đẹp.',
        ],
  )
  if (m) {
    branch(
      11,
      'Một tờ giấy mới',
      0,
      pair,
      [
        [M, 'Đừng chụp nhé. Để tớ vẽ lại cái ghế. Chữ ở dưới là chuyện riêng của tớ.'],
        [A, 'Ừ. Tớ lấy giấy trắng cho cậu nhé?'],
        [M, 'Cảm ơn cậu. Cho tớ cả bút xanh nữa.'],
        [n, 'Cuốn sổ nằm gọn trong cặp. Trên tờ giấy mới, chiếc ghế có thêm một chiếc lá nhỏ.'],
      ],
      14,
    )
    branch(
      12,
      'Con đường nét đứt',
      0,
      pair,
      [
        [M, 'Tớ muốn giữ bức này. Nhưng tớ biết lối tắt từ cổng trường tới gốc phượng.'],
        [A, 'Thế cậu chỉ đường bằng nét đứt được không?'],
        [M, 'Được. Đoạn qua vòi nước hay trơn, để tớ vẽ lối khác.'],
        [n, 'Đường vòng dài hơn một chút nhưng đi qua cả thư viện. Cuốn sổ vẫn ở trong cặp.'],
      ],
      14,
    )
    branch(
      13,
      'Ô trống được giữ lại',
      0,
      mc,
      [
        [M, 'Con chưa muốn đưa hình. Con có thể gửi cô sau không ạ?'],
        [C, 'Được. Cô để một ô gắn bằng kẹp giấy. Con cũng có thể chọn không gửi.'],
        [
          n,
          'Cô nhắc cả lớp chỉ dùng những gì từng bạn đồng ý góp. Một chiếc kẹp vàng giữ ô giấy ở góc bản đồ.',
        ],
      ],
      14,
    )
  } else {
    branch(
      11,
      'Lời hỏi nhỏ',
      0,
      pair,
      [
        [A, 'Khoan chụp đã. Minh ơi, cậu muốn góp hình nào không? Không cũng được.'],
        [M, 'Trang này tớ muốn giữ riêng. Tớ vẽ cái ghế ra tờ khác nhé.'],
        [A, 'Ừ. Tớ sẽ chờ cậu đưa tờ mới.'],
        [n, 'Minh cất sổ. Trên tờ mới chỉ có chiếc ghế xanh và một chiếc lá.'],
      ],
      14,
    )
    branch(
      12,
      'Ra sân nhìn tận mắt',
      1,
      [A],
      [
        [A, 'Để sổ của Minh yên nhé. Mình ra sân ngắm cái ghế thật đi.'],
        [
          n,
          'Nhìn từ sân, nhóm mới thấy có hai lối tới gốc phượng. Một lối qua thư viện, lối kia qua vòi nước.',
        ],
        [A, 'Vẽ lối qua thư viện nhé, chỗ vòi nước hơi trơn.'],
        [n, 'Trên bản đồ xuất hiện một con đường nét đứt. Không ai chụp trang sổ.'],
      ],
      14,
    )
    branch(
      13,
      'Kịp dừng lại',
      0,
      pair,
      [
        [A, 'Các cậu lại đây xem này! Minh vẽ đẹp lắm!'],
        [M, 'Khoan! Tớ không muốn mọi người đọc trang này.'],
        [n, 'Minh khép sổ. An lùi lại, ra hiệu cho các bạn dừng. Chưa có ai chụp hình.'],
        [A, 'Tớ xin lỗi vì gọi mọi người khi chưa hỏi cậu. Mình để ô này trống nhé.'],
        [n, 'Cả nhóm gắn một tờ trắng bằng chiếc kẹp vàng. Minh chọn cất sổ.'],
      ],
      14,
    )
  }
  put(
    14,
    'Trước giờ trưng bày',
    2,
    pair,
    [
      [
        n,
        'Cuối buổi, các nhóm mang bản đồ đến thư viện. Cô Lan đã ghé bàn Minh và hỏi từng bạn muốn góp phần nào.',
      ],
      [
        n,
        'Còn năm phút. Tấm bản đồ vẫn thiếu một dòng chào mừng. Trên bàn có hai cây bút và một xấp thẻ trắng.',
      ],
      m
        ? [M, 'Hồi mới đến, mình chỉ ước có ai chỉ chỗ ngồi. Mình có cần đứng lên đọc không nhỉ?', true]
        : [A, 'Nếu cứ tự chia việc, có khi mình lại nói thay người khác. Mình có thể làm gì khác?', true],
    ],
    15,
  )
  question(
    15,
    'Dòng chào mừng',
    2,
    m ? 'Minh muốn góp lời chào theo cách nào?' : 'An sẽ chia việc cuối cùng thế nào?',
    m
      ? [
          'Mời An cùng viết, mỗi người một nửa câu.',
          'Viết một thẻ riêng, nhờ cô đọc giúp.',
          'Ngồi cạnh cô và chỉ chỗ gắn thẻ, chưa viết lời nào.',
        ]
      : [
          'Hỏi Minh có muốn cùng viết lời chào không.',
          'Mời mỗi bạn tự chọn một việc, kể cả làm ở bàn riêng.',
          'Nhờ cô giúp dành thêm thời gian cho người chưa sẵn sàng.',
        ],
  )
  if (m) {
    branch(
      16,
      'Hai nét chữ',
      2,
      pair,
      [
        [M, 'An này, tớ viết nửa đầu. Cậu viết nửa sau được không?'],
        [A, 'Được. Cậu định mở đầu thế nào?'],
        [M, 'Nếu bạn chưa biết ngồi đâu…'],
        [A, '…thì ghế dưới gốc phượng vẫn còn chỗ.'],
        [n, 'Hai nét chữ nghiêng về hai phía. Minh không tẩy đi như mọi lần.'],
      ],
      19,
    )
    branch(
      17,
      'Một giọng đọc giúp',
      2,
      mc,
      [
        [M, 'Cô đọc hộ con nhé. Đừng đọc tên con ạ.'],
        [C, 'Ừ. Cô chỉ đọc dòng này khi con gật đầu nhé.'],
        [n, 'Minh gật đầu. Cô cầm thẻ lên.'],
        [C, 'Nếu bạn thích ngồi yên, dưới gốc phượng có một chỗ rất mát.'],
        [n, 'Minh nghe câu của mình vang lên mà vẫn được ngồi ở chỗ đã chọn.'],
      ],
      19,
    )
    branch(
      18,
      'Vị trí vừa tầm',
      2,
      mc,
      [
        [M, 'Con chưa muốn viết. Con chỉ chỗ dán được không ạ?'],
        [C, 'Được. Theo con chỗ nào dễ nhìn nhất?'],
        [M, 'Thấp hơn một tí ạ. Bạn nào thấp như con cũng đọc được.'],
        [n, 'Cô hạ tấm thẻ xuống. Một bạn khác viết lời chào. Minh lùi lại xem thử từ cửa.'],
      ],
      19,
    )
  } else {
    branch(
      16,
      'Một lời mời để ngỏ',
      2,
      pair,
      [
        [A, 'Minh ơi, lúc sáng tớ đã nói lời khó nghe. Tớ xin lỗi. Cậu có muốn viết cùng không?'],
        [M, 'Tớ viết một nửa thôi nhé. Tớ vẫn còn hơi buồn.'],
        [A, 'Ừ. Cậu muốn bắt đầu thế nào?'],
        [M, 'Nếu bạn chưa biết ngồi đâu…'],
        [A, '…thì ghế dưới gốc phượng vẫn còn chỗ.'],
        [n, 'Hai nét chữ đứng cạnh nhau. Câu chuyện buổi sáng vẫn có thể được nói tiếp vào lúc khác.'],
      ],
      19,
    )
    branch(
      17,
      'Mỗi người một việc',
      2,
      pair,
      [
        [A, 'Ai muốn viết, ai thích xếp thẻ? Mình có thể làm ở bàn riêng nữa.'],
        [M, 'Tớ xếp thẻ nhé. Hôm nay tớ muốn ngồi bên cửa sổ.'],
        [A, 'Được. Tớ sẽ để cả xấp ở đó.'],
        [n, 'An chờ Minh xếp xong mới dán. Hai người không cần ngồi cạnh nhau để cùng góp sức.'],
      ],
      19,
    )
    branch(
      18,
      'Thêm chút thời gian',
      2,
      ac,
      [
        [A, 'Cô ơi, còn bạn chưa muốn viết ngay. Mình có thể chừa chỗ không ạ?'],
        [C, 'Được. Mai ai muốn thì thêm thẻ. Hôm nay mình treo bản đồ với những gì đã có.'],
        [n, 'An buộc một phong bì đựng thẻ trắng dưới tấm bản đồ. Lần này, An để mọi người tự lấy thẻ.'],
      ],
      19,
    )
  }
  put(
    19,
    'Sáng hôm sau',
    1,
    mc,
    [
      [
        n,
        'Sáng hôm sau, một bạn mới dừng lại xem bản đồ, rồi đi ra gốc phượng. Bạn đặt cặp xuống đất, chừa nửa ghế bên cạnh.',
      ],
      [n, 'Ở một góc sân, cô Lan gặp riêng Minh để hỏi thăm.'],
      [C, 'Hôm nay con thấy thế nào? Có điều gì con muốn cô cùng giải quyết thêm không?'],
      [M, 'Con vẫn hơi ngại lúc chia nhóm. Lần tới cô cho tụi con chọn việc trước được không ạ?'],
      [
        C,
        'Cô sẽ chuẩn bị thẻ công việc để từng bạn chọn. Nếu con thấy không an toàn, cứ tìm cô hoặc một người lớn con tin nhé.',
      ],
      [n, 'Trước giờ vào lớp, cô cũng gặp riêng An. Hai cô trò thử lại cách mời một bạn vào nhóm.'],
      [n, 'Minh bước đến ghế xanh.'],
      [M, 'Mình ngồi đây nhé?'],
      [n, 'Bạn mới gật đầu. Hai chiếc cặp nằm cạnh nhau dưới đất.'],
    ],
    20,
  )
  put(
    20,
    'Điều còn đọng lại',
    1,
    [m ? M : A],
    [
      [
        n,
        m
          ? 'Nếu là Minh, lúc nào bạn thấy mình được lắng nghe nhất?'
          : 'Nếu là An, bạn muốn nói lại câu nào theo cách khác?',
      ],
    ],
    0,
    'end',
  )
  return arr
}
const chaptersByRole = { minh: bookScenes('minh'), an: bookScenes('an') }
const afterthought = {
  minh: {
    4: [
      'Nói ra xong, mình dễ thở hơn. Nhưng giờ mình vẫn muốn ngồi riêng.',
      'Mình đã nghe Minh nói buồn. Kéo một chiếc ghế ra thôi có lẽ chưa đủ.',
    ],
    5: [
      'Mình đã chọn được chỗ để nói. Vậy là mình không cần kể giữa lớp.',
      'Mình thấy Minh đi về phía cô. Mình chưa biết hai người nói gì.',
    ],
    6: [
      'Chưa tìm được lời nào cũng được. Mình có thể đi cùng cô.',
      'Mình thấy Minh ngồi im. Lúc đầu mình cứ tưởng thế là bạn ấy không để bụng.',
    ],
    11: [
      'Mình có thể chia sẻ một phần và giữ phần còn lại cho mình.',
      'Chờ tờ giấy mới lâu hơn một chút. Lần này Minh đã tự đưa nó cho mình.',
    ],
    12: [
      'Mình đã góp được một điều mà chẳng cần mở sổ.',
      'Mình không để ý chỗ nước trơn. Minh biết một lối khác hay thật.',
    ],
    13: [
      'Mình yên tâm hơn khi biết ô ấy có thể để trống.',
      'Có một ô để trống. Mình có thể đợi, đâu cần làm thay Minh.',
    ],
    16: ['Hai nét chữ khác nhau. Mình lại thích như vậy.', 'Nửa đầu của Minh giúp mình nghĩ được nửa sau.'],
    17: [
      'Nghe cô đọc câu mình viết cũng vui. Mình chưa muốn đứng trước lớp.',
      'Mình nghe cô đọc một lời chào. Mình không cần biết ai viết mới thấy nó hay.',
    ],
    18: [
      'Mình đâu cần viết thật đẹp mới giúp được.',
      'Hóa ra chỗ treo tấm thẻ cũng quan trọng như dòng chữ.',
    ],
  },
  an: {
    4: [
      'An đã xin lỗi. Mình vẫn cần thêm thời gian.',
      'Mình muốn nghe Minh bảo là ổn. Nhưng mình có thể chờ.',
    ],
    5: [
      'Không ai nói gì nữa. Mình cứ tự hỏi mình đã làm gì sai.',
      'Mình cắt xong rồi, mà vẫn chưa sửa được câu mình vừa nói.',
    ],
    6: [
      'Mình chưa biết nhóm định làm gì. Mình muốn được tự chọn một việc.',
      'Có việc mình có thể chia ra thật. Sao nãy giờ mình không thấy nhỉ?',
    ],
    11: [
      'Mình vui vì An hỏi trước. Phần chữ kia vẫn là của mình.',
      'Lời từ chối của Minh chỉ dành cho trang sổ đó. Bạn vẫn muốn vẽ.',
    ],
    12: [
      'Mình thấy các bạn tự đi quan sát. Mình có thể cất sổ đi rồi.',
      'Đi vòng một chút lại tìm ra cả một con đường.',
    ],
    13: [
      'May mà mọi người đã dừng. Lần sau mình muốn được hỏi trước.',
      'Mình định khen, nhưng lại làm Minh lo. May là mình đã kịp dừng.',
    ],
    16: [
      'Mình vẫn còn buồn một chút và vẫn muốn viết cùng An. Cả hai đều thật.',
      'Mình cứ tưởng phải nói thật dài. Thì ra mình cần chờ Minh nói xong.',
    ],
    17: [
      'Ngồi ở bàn bên này, mình vẫn là một phần của nhóm.',
      'Minh không ngồi cạnh mình. Thế mà cả hai vẫn làm xong phần việc.',
    ],
    18: [
      'Mai mình có thể lấy một tấm thẻ, nếu mình muốn.',
      'Mình còn sợ chậm. Nhưng giờ đã có cách để các bạn góp phần sau.',
    ],
  },
}
const handoffs = [
  {
    minh: [
      'Minh đã nói mình buồn. An đã xin lỗi, nhưng Minh vẫn cần khoảng lặng.',
      'Đúng hẹn, cô Lan chờ Minh ở ghế xanh. Không có bạn nào đi theo.',
      'Minh chưa nói được ở bàn. Cô đi cạnh Minh, chậm rãi chờ cậu mở lời.',
    ],
    an: [
      'Sau lời xin lỗi, An để Minh ngồi riêng. Cô Lan đến hỏi thăm Minh.',
      'Cô thấy Minh chưa có nhóm. An còn ở lại với mũi tên giấy vừa cắt.',
      'An xem lại danh sách chia việc. Cô Lan đi tìm Minh như đã hứa.',
    ],
  },
  {
    minh: [
      'Chiếc ghế có một chiếc lá nhỏ đã được gắn lên bản đồ. Trang nhật ký vẫn nằm trong cặp Minh.',
      'Con đường nét đứt Minh vẽ đã nối cổng trường với thư viện. Trang sổ vẫn được giữ riêng.',
      'Cô Lan để chiếc kẹp vàng ở góc bản đồ. Minh chưa cần quyết định góp tranh.',
    ],
    an: [
      'An đón lấy bức vẽ mới từ tay Minh. Trên giấy chỉ có chiếc ghế và một chiếc lá.',
      'Nhóm An tô đậm đường vòng qua thư viện. Không cần dùng đến trang sổ của Minh.',
      'Chiếc kẹp vàng vẫn giữ một tờ giấy trắng. An không gọi bạn nào tới xem sổ nữa.',
    ],
  },
  {
    minh: [
      'Hôm sau, hai nửa lời chào vẫn nằm cạnh nhau trên cửa thư viện.',
      'Cô đọc lời chào một lần nữa mà không nêu tên, như đã hứa với Minh.',
      'Tờ giấy được treo thấp vừa tầm mắt của các bạn mới.',
    ],
    an: [
      'Hôm sau, hai nét chữ vẫn đứng cạnh nhau trên tấm thẻ.',
      'Những tấm thẻ Minh xếp đã được An dán ngay ngắn cạnh nhau.',
      'Trong phong bì An treo đã có thêm một tấm thẻ được viết bằng mực tím.',
    ],
  },
]
export const story = {
  T,
  opts,
  effects,
  guides,
  spokenLines,
  bookTitle,
  bookSummary,
  bookGuide,
  bookNames,
  chapters,
  bio,
  chaptersByRole,
  afterthought,
  handoffs,
}
