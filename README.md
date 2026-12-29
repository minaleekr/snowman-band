# snowman-band

Claude Code 입력창 위에 눈밭을 만드는 모드입니다. 눈이 내려 쌓이고, 마우스로 눈을 쓸거나 굴려서 눈사람을 만들 수 있습니다. 갈색 친구도 함께 있습니다.

A Claude Code mod that puts a snowfield above the prompt. Snow falls and piles up; sweep it with the mouse, roll it into balls, and stack two balls into a snowman.

## 설치 / Install

터미널의 Claude Code 입력창에서:

```
/plugin install snowman-band --marketplace minaleekr/snowman-band
```

셸에서:

```bash
claude plugin install snowman-band --marketplace minaleekr/snowman-band
```

데스크톱 앱에서는 입력창 옆 **+** → **Plugins** → **Add marketplace**에 `minaleekr/snowman-band`를 넣고 **Add plugin**을 누릅니다.

## 놀기 / Play

- **쓸기 / Sweep:** 쌓인 눈 위로 마우스를 움직이면 눈이 밀려 모입니다.
- **굴리기 / Roll:** 쌓인 눈을 누른 채 끌면 눈덩이가 커집니다. 놓으면 떨어집니다.
- **눈사람 / Snowman:** 눈덩이를 다른 눈덩이 위에 놓으면 눈사람이 됩니다.
- **옮기기 / Move:** 눈덩이나 눈사람을 끌어서 옮깁니다.
- `/snowman`: 숨기기, 다시 보이기 (hide or show)
- `/snowman reset`: 새 눈밭으로 시작 (start over)

위 방법은 내 컴퓨터에서 도는 세션(데스크톱 앱, 마우스를 지원하는 터미널)에서 됩니다.

**클라우드 세션**에서는 끌기 대신 건드리는 눈밭이 나옵니다. 눈더미, 모자, 목도리, 당근, 나뭇가지에 마우스를 대면 날아가 눈사람이 됩니다. **눈밭 새로 만들기** 버튼으로 다시 시작합니다. VS Code에서는 움직이는 그림만 나옵니다.

Rolling needs a session on your own computer (desktop app, or a terminal with mouse support). In a cloud session, hover the snow mounds, hat, scarf, carrot and twigs instead: they fly over and build the snowman. VS Code shows a moving picture only.

## 웹페이지 / Web page

`docs/index.html`은 화면 전체에서 노는 눈밭입니다. 설치 없이 브라우저로 이 파일을 열면 됩니다. 눈덩이를 굴려 3단까지 쌓을 수 있고, 휴대폰 터치도 됩니다.

`docs/index.html` is a full-screen version of the snowfield. Open it in any browser; nothing to install. It works with touch too.
