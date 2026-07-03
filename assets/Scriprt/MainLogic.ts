import { _decorator, AudioClip, Color, Component, EventTouch, find, Input, instantiate, log, Node, Prefab, Sprite, tween, UITransform, v2, v3, Vec2, Vec3, view, Animation, sp, PhysicsSystem2D, Graphics } from 'cc';
import { DataManager } from './DataManager';
import { PHY_GROUP } from './Phy_Group';
import { Item } from './Item';
import { AdManager } from './AdManager';
import super_html_playable from './super_html_playable';
import { Responsive2D } from './Responsive2D';
const { ccclass, property } = _decorator;



@ccclass('MainLogic')
export class MainLogic extends Component {
    @property(Node)
    hand: Node = null;
    ads: Node;
    cVas: Node;
    isMove: boolean = true;
    item: Node;
    effHand: any;
    // audio all game
    @property({ type: [AudioClip] })
    sound: AudioClip[] = [];
    game: Node;
    @property(Node)
    hand2: Node = null;

    color: Color = Color.fromHEX(new Color, "#ffffffff");

    isBrush: boolean = false;
    @property(Node)
    handTool: Node = null;
    typeTool: number = 1;
    @property(Prefab)
    eventRadiant: Prefab = null;

    @property(Node)
    menuColor: Node = null;

    bucket: Node;
    @property(Node)
    offHin: Node = null;
    @property(Node)
    pickChar: Node = null;

    @property(Prefab)
    paper: Prefab = null;


    start() {
        let t = this;
        t.cVas = find('Canvas');
        t.ads = find('Canvas/Ads');
        t.game = find('Canvas/Game');
        view.on("canvas-resize", () => {
            t.resize();
        });
        t.resize();
        // t.activeHand();
        t.registerEvent();
        t.cVas.on(Input.EventType.TOUCH_START, t.firstClick, t);
        // t.test()
        // t.handAnimation()
        t.EPC()
    }

    firstClick() {
        let t = this;
        DataManager.instance.playAudio(t.node, t.sound[1], 'loop');
        t.cVas.off(Input.EventType.TOUCH_START, t.firstClick, t);
        // t.stopHandTween();

    }

    resize() {
        const screenSize = view.getVisibleSize();
        let width = screenSize.width;
        let height = screenSize.height;
        let ratio = width / height;
        let btn = find('Canvas/Button');
        let title = find('Canvas/Brand');

        if (width < height) {
            // doc
            btn.active = !(ratio > 0.57);
            title.active = !(ratio > 0.58);
        } else {
            // ngang
            btn.active = true;
            title.active == true;
        }
        log(ratio);
    }



    pickItem(event: EventTouch) {
        let t = this;
        let check = event.target;
        if (!DataManager.instance.done && t.isMove == false) {
            // t.item = check;
            const mousePosition = new Vec3(event.getUILocation().x, event.getUILocation().y, 0);
            let localPosition = new Vec3();
            t.game.getComponent(UITransform).convertToNodeSpaceAR(mousePosition, localPosition);
            t.handTool.position = localPosition;
            t.isMove = true;
        }
    }
    moveItem(event: EventTouch) {
        let t = this;
        if (t.isMove) {
            const mousePosition = new Vec3(event.getUILocation().x, event.getUILocation().y, 0);
            let localPosition = new Vec3();
            t.game.getComponent(UITransform).convertToNodeSpaceAR(mousePosition, localPosition);
            t.handTool.position = localPosition;
        }
    }
    dropItem(event: EventTouch) {
        let t = this;
        // if (t.isMove && t.handTool.getComponent(Item).newCheck.length > 0) {
        //     // event corret or fail
        //     t.eventDraw(t.handTool.getComponent(Item).other.name)
        // }
        t.isMove = false
    }


    eventDraw(name: string) {
        let t = this;

        // t.isMove = true;
        let pieceDraw = t.game.getChildByName(name);
        switch (t.typeTool) {
            case 1:
                // draw radian color;
                // t.eventResizeRadiant(color, posMouse);
                pieceDraw.getComponent(Sprite).color = t.color;
                break;
            case 2:
                pieceDraw.getComponent(Sprite).color = t.color;
                break;
            default:
                break;
        }
        DataManager.instance.countDone++;
        DataManager.instance.playAudio(t.game, t.sound[0], 'nloop');

        if (DataManager.instance.countDone == 1) {

            const screenSize = view.getVisibleSize();
            let width = screenSize.width;
            let height = screenSize.height;
            let ratio = width / height;
            if (width < height) {
                find('Canvas/Button').active = !(ratio > 0.57);
            }
        }
    }

    eventResizeRadiant(n: Node, pos: Vec2) {
        let t = this;
        let time = 1.5;
        let temp = instantiate(t.eventRadiant);
        temp.getComponent(Sprite).color = t.color;
        temp.scale = v3(0.01, 0.01, 0);
        n.addChild(temp);

        const mousePosition = new Vec3(pos.x, pos.y, 0);
        let localPosition = new Vec3();
        n.getComponent(UITransform).convertToNodeSpaceAR(mousePosition, localPosition);
        temp.position = localPosition;

        tween(temp).to(time, { scale: v3(1, 1, 0) }).call(() => {
            t.isMove = false;
            n.getComponent(Sprite).color = t.color;
            temp.destroy();
        }).start()

    }




    registerEvent() {
        let t = this;
        t.game.children.forEach(e => {
        });
        t.game.on(Input.EventType.TOUCH_START, t.pickItem, t);
        t.game.on(Input.EventType.TOUCH_MOVE, t.moveItem, t);
        t.game.on(Input.EventType.TOUCH_END, t.dropItem, t);
        t.game.on(Input.EventType.TOUCH_CANCEL, t.dropItem, t);
    }


    pickcolor(e) {
        let t = this;
        t.color = e.target.getComponent(Sprite).color;
        log(t.color + "what color");
        t.menuColor.getChildByName("select").getComponent(Sprite).color = t.color;
        DataManager.instance.playAudio(t.menuColor, t.sound[0], 'nloop');
    }




    pickMainColor(e) {
        let t = this;
        let choise = t.menuColor.getChildByPath("mainColor/pick");
        let temp = e.target;
        let colorMain: Color = temp.getComponent(Sprite).color
        choise.setPosition(v3(temp.position.x, choise.position.y));
        let tableColor = t.menuColor.getChildByName("color");
        for (let i = 0; i < tableColor.children.length / 2 - 1; i++) {
            tableColor.children[i].getComponent(Sprite).color = new Color(colorMain.r - 120 + (i * 20), colorMain.g, colorMain.b);
            // console.log(colorMain.r - 120 + (i * 20), "a");

        }
        tableColor.children[tableColor.children.length / 2 - 1].getComponent(Sprite).color = colorMain
        for (let i = tableColor.children.length / 2; i < tableColor.children.length; i++) {
            tableColor.children[i].getComponent(Sprite).color = new Color(colorMain.r, colorMain.g, colorMain.b, 255 - (i * 10));
            // console.log(colorMain.b, 255 - (i * 10), "b");


        }
        t.color = colorMain
        t.menuColor.getChildByName("select").getComponent(Sprite).color = t.color;
    }


    pickToolDraw(e) {
        let t = this;
        // set value for tool
        if (e.target.name == 'M') {
            t.isBrush = false;
            t.typeTool = 1
        } else {
            t.isBrush = true;
            t.typeTool = 2
        }

        // animation for button tool 
        let marker = t.cVas.getChildByPath("color_table/tool/1");
        let posMarker = marker.position;
        let brush = t.cVas.getChildByPath("color_table/tool/2");
        let posBrush = brush.position;
        let time = 0.3;
        tween(marker).to(time, { position: v3(posMarker.x, t.isBrush ? 35 : 40, posMarker.z) }).start();
        tween(brush).to(time, { position: v3(posBrush.x, t.isBrush ? 40 : 35, posBrush.z) }).start();

        // animation for handtool
        t.changeTool();

    }

    changeTool(off: boolean = false) {
        let t = this;
        if (off) {
            t.handTool.getChildByName("marker").active = false;
            t.handTool.getChildByName("Brush").active = false;
        } else {
            t.handTool.getChildByName("marker").active = !t.isBrush;
            t.handTool.getChildByName("Brush").active = t.isBrush;
        }
    }

    effHandHint = null;
    frist: boolean = false;
    handAnimation() {
        let t = this;
        let time = t.frist ? 1 : 0.3;
        let positionStatr = find('Canvas/Game/menuColor/color/5').getWorldPosition(new Vec3);
        //  find('Canvas/Game/menuColor/mainColor/1').getWorldPosition(new Vec3);
        // let positionTemp = find('Canvas/Game/menuColor/color/5').getWorldPosition(new Vec3);
        let positionEnd = find("Canvas/Game/ph").getWorldPosition(new Vec3);
        let ani = t.hand2.getComponent(sp.Skeleton);
        t.hand2.setWorldPosition(positionStatr);
        t.hand2.active = t.frist
        ani.setAnimation(0, "action_click", false);
        ani.addAnimation(0, "idle", true);
        t.effHandHint = tween(t.hand2)
            .delay(time)
            .call(() => {
                t.frist = true;
            })
            // .to(time, { worldPosition: positionTemp })
            // .call(() => {
            //     ani.setAnimation(0, "action_click", false);
            //     ani.addAnimation(0, "idle", true);
            // })
            // .delay(time)
            .to(time, { worldPosition: positionEnd })
            .call(() => {
                ani.setAnimation(0, "action_click", false);
                ani.addAnimation(0, "idle", true);
            })
            .delay(time)
            .call(() => {
                t.hand2.active = false;
                t.handAnimation();
            })
            .start()

    }

    update(deltaTime: number) {
        if (DataManager.instance.countDone === 5
            || DataManager.instance.countFail === 7
        ) {
            this.ads.active = true
            if (!DataManager.instance.done) {
                DataManager.instance.done = true;
                // DataManager.instance.playAudio(this.node, this.cVas.getComponent(MainLogic).sound[1], 'noLoop');
                this.EventNetWork();
                this.node.getComponent(AdManager).openAdUrl();
            }
        }
    }
    positionHand: boolean = false;
    activeHand() {
        let t = this;
        let time = t.positionHand ? 0.5 : 0.1
        let nodeE = find("Canvas/Game/7").position
        let nodeS = find('Canvas/Game/menuColor/mainColor/1').position;
        let nodeS1 =
            find('Canvas/Game/menuColor/color/5').position;

        let posSLocal = new Vec3();
        let posELocal = new Vec3();
        let posS1Local = new Vec3();

        let eWord = new Vec3();
        let sWord = new Vec3();
        let s1Word = new Vec3();


        find('Canvas/Game').getComponent(UITransform).convertToWorldSpaceAR(nodeE, eWord);
        t.node.getComponent(UITransform).convertToNodeSpaceAR(eWord, posELocal);

        find('Canvas/Game/menuColor/mainColor').getComponent(UITransform).convertToWorldSpaceAR(nodeS, sWord);
        t.node.getComponent(UITransform).convertToNodeSpaceAR(sWord, posSLocal);

        find('Canvas/Game/menuColor/color').getComponent(UITransform).convertToWorldSpaceAR(nodeS1, s1Word);
        t.node.getComponent(UITransform).convertToNodeSpaceAR(s1Word, posS1Local);

        this.hand.setPosition(posSLocal.x, posSLocal.y, posSLocal.z);
        this.hand.active = t.positionHand;
        let eff = tween()
            .by(time, { scale: new Vec3(-0.03, -0.03, - 0.03) })
            .by(time, { scale: new Vec3(0.03, 0.03, 0.03) })
            .call(() => {
            })
        let eff1 = tween()
            .to(time, { position: new Vec3(posELocal.x, posELocal.y, posELocal.z) })
            .call(() => {
                this.hand.active = false;
            })
        let eff2 = tween()
            .by(time, { scale: v3(0.01, 0.01, 1) })
            .call(() => {
                this.hand.active = false;
            })
        let eff3 = tween()
            .to(time, { position: new Vec3(posS1Local.x, posS1Local.y, posS1Local.z) })
            .by(time, { scale: new Vec3(-0.03, -0.03, - 0.03) })
            .by(time, { scale: new Vec3(0.03, 0.03, 0.03) })
            .call(() => {
            })

        let eff4 = tween()
            .to(time, { position: new Vec3(posS1Local.x, posS1Local.y, posS1Local.z) })
            .call(() => {
            })


        this.effHand = tween(this.hand)
            .sequence(
                // eff,
                eff4,
                eff1,
                // eff2,
                tween().call(() => {
                    this.activeHand();
                    t.positionHand = true;
                })
            )
            .start();



    }
    effHint
    test() {
        let t = this;
        let textHint = find('Canvas/Game/hint');
        let eff1 = tween()
            .by(0.5, { scale: new Vec3(-0.05, -0.05, -0.05) })
            .by(0.5, { scale: new Vec3(0.05, 0.05, 0.05) })

        t.effHint = tween(textHint).repeatForever(eff1).start()
    }

    stopHandTween() {
        let t = this;
        // t.game.getChildByName("Color").active ? t.offHint() : 0;
        // if (t.effHand) {
        //     t.effHand.stop();
        //     t.effHand = null;
        //     t.hand.active = false;
        //     t.effHint.stop();
        //     find('Canvas/Game/hint').active = false;
        // }
        if (t.effHandHint) {
            t.offHint()
            t.effHandHint.stop();
            t.effHandHint = null;
            t.hand2.active = false;
            t.effHint.stop();
            find('Canvas/Game/hint').active = false;
        }

    }


    offHint() {
        let t = this;
        // invisible of color example
        let invi = t.game.getChildByName("Color");
        invi.getComponent(Animation).play();
        invi.getComponent(Animation).on(Animation.EventType.FINISHED, () => {
            invi.active = false;
        }, this);
        t.offHin.destroy()
    }


    // new logic



    eff
    // event Pick Char
    EPC() {
        let t = this;
        let time = 0.5;
        let rightChar = t.pickChar.getChildByName("Right");
        let leftChar = t.pickChar.getChildByName("Left");
        let text = t.pickChar.getChildByName("text");

        tween(rightChar)
            .by(time, { scale: new Vec3(0.1, 0.1, 0.1) })
            .by(time, { scale: new Vec3(-0.1, -0.1, -0.1) })
            .call(() => { })
            .start()

        tween(leftChar)
            .by(time, { scale: new Vec3(0.1, 0.1, 0.1) })
            .by(time, { scale: new Vec3(-0.1, -0.1, -0.1) })
            .call(() => { })
            .start()
        t.eff = tween(text)
            .by(time, { scale: new Vec3(-0.1, -0.1, -0.1) })
            .by(time, { scale: new Vec3(0.1, 0.1, 0.1) })
            .call(() => {
                t.EPC()
            })
            .start()

    }




    // pick char play game
    PCPG(event: Event, customEventData: string) {
        let t = this
        t.eff.stop();
        t.eff = null;
        t.pickChar.destroy();
        t.Char = "Char" + customEventData
        t.REA(t.Char)
        DataManager.instance.playAudio(t.node, t.sound[1], 'loop');
        t.menuColor.active = true;
    }


    // register event all 
    isAnim: boolean = false;
    Char: string = ""
    REA(whatPick: string) {
        let t = this;
        let charMain = t.game.getChildByName(whatPick)
        charMain.active = true;
        charMain.on(Node.EventType.TOUCH_START, t.onTouchStart, t);
        t.APTP(false);
        t.isBrush = true
    }





    onTouchStart(event) {
        let t = this;
        const collider = PhysicsSystem2D.instance.testPoint(event.getUILocation());
        if (collider.length > 0 && t.isBrush) {
            t.isAnim = true;
            let pieceDrawColor = collider[0].node;
            pieceDrawColor.setSiblingIndex(pieceDrawColor.parent.children.length);
            pieceDrawColor.getComponent(Sprite).color = t.color;
            DataManager.instance.countDone++;
        }
    }


    pickTool(event: Event, customEventData: string) {
        let t = this;
        t.menuColor.getChildByPath("toolTable/btn" + customEventData).getComponent(Sprite).color = new Color("#0097DF")
        let otherBtn = ""
        if (customEventData == "1") {
            t.isBrush = false
            otherBtn = "2"
            t.APTP(true)
        } else {
            t.APTP(false)
            t.isBrush = true
            otherBtn = "1"
        }
        t.menuColor.getChildByPath("toolTable/btn" + otherBtn).getComponent(Sprite).color = new Color("#979595")
    }




    // draw color
    DC(pieceDrawColor) {
        let t = this;
        t.isAnim = false;
        pieceDrawColor.setSiblingIndex(pieceDrawColor.parent.children.length);
        pieceDrawColor.getComponent(Sprite).color = t.color;
        DataManager.instance.countDone++;
    }


    //active paper to Pain
    paperUser = null;
    APTP(isPaint: boolean) {
        let t = this;
        if (isPaint) {
            let paper = instantiate(t.paper);
            paper.setPosition(new Vec3(0, 0, 0));
            t.game.getChildByName(t.Char).addChild(paper);
            paper.on(Node.EventType.TOUCH_START, t.STFGP, t);
            paper.on(Node.EventType.TOUCH_MOVE, t.MTFPOP, t)
            paper.on(Node.EventType.TOUCH_END, t.ETP, t);
            paper.on(Node.EventType.TOUCH_CANCEL, t.ETP, t);
            t.paperUser = paper;
        } else {
            if (t.paperUser == null) return;
            t.paperUser.off(Node.EventType.TOUCH_START, t.STFGP, t);
            t.paperUser.off(Node.EventType.TOUCH_MOVE, t.MTFPOP, t)
            t.paperUser.off(Node.EventType.TOUCH_END, t.ETP, t);
            t.paperUser.off(Node.EventType.TOUCH_CANCEL, t.ETP, t);
            t.paperUser = null;
            t.pointBefore = null;
        }
    }





    //start touch for get positiopn
    STFGP(e) {
        let t = this;
        const mousePosition = new Vec3(e.getUILocation().x, e.getUILocation().y, 0);
        let localPosition = new Vec3();
        t.game.getChildByName(t.Char).getComponent(UITransform).convertToNodeSpaceAR(mousePosition, localPosition);
        t.pointBefore = new Vec2(localPosition.x, localPosition.y)
        // log('aa')
    }






    pointBefore = null;
    //move touch for pain on paper
    MTFPOP(e) {
        let t = this;
        if (t.paperUser != null && t.pointBefore != null) {
            // log("bb")
            const mousePosition = new Vec3(e.getUILocation().x, e.getUILocation().y, 0);
            let localPosition = new Vec3();
            t.game.getChildByName(t.Char).getComponent(UITransform).convertToNodeSpaceAR(mousePosition, localPosition);
            let g = t.paperUser.getComponent(Graphics);
            g.lineWidth = 6;
            let color = t.color.toString();
            // log(color + "color")
            // g.fillColor.fromHEX(color);
            g.strokeColor.fromHEX(t.rgbaToHex(color));
            // const mousePosition = new Vec3(e.getUILocation().x, e.getUILocation().y, 0);
            g.moveTo(t.pointBefore);
            g.lineTo(localPosition.x, localPosition.y);
            g.close();
            g.stroke();
            g.fill();
            t.pointBefore = new Vec2(localPosition.x, localPosition.y)
        }
    }


    rgbaToHex(rgba) {
        // Tách các giá trị R, G, B, A từ chuỗi RGBA
        const matches = rgba.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*[\d.]+)?\)/);
        if (!matches) return null; // Trả về null nếu định dạng không đúng

        // Lấy giá trị R, G, B
        const r = parseInt(matches[1]);
        const g = parseInt(matches[2]);
        const b = parseInt(matches[3]);

        // Chuyển đổi sang HEX
        const rHex = r.toString(16).padStart(2, '0');
        const gHex = g.toString(16).padStart(2, '0');
        const bHex = b.toString(16).padStart(2, '0');

        // Trả về mã HEX
        return `#${rHex}${gHex}${bHex}`.toUpperCase();
    }



    // end touch pain
    ETP() {
        let t = this;
        // log("cc")
        t.pointBefore = null;
    }



    EventNetWork() {
        super_html_playable.game_end();
    }
}

