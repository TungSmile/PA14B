import { _decorator, BoxCollider2D, CCBoolean, CCInteger, Collider2D, Component, Contact2DType, IPhysics2DContact, log, Node, PolygonCollider2D, SpriteFrame, Vec3 } from 'cc';
import { PHY_GROUP } from './Phy_Group';
const { ccclass, property } = _decorator;

@ccclass('Item')
export class Item extends Component {
    private initialPostion: Vec3;
    check: boolean = false;
    other: Node;
    polygon: BoxCollider2D = null;
    collide: Collider2D = null;
    newCheck: Node[] = [];
    indexOld: number;

    start() {
        let t = this;
        t.initialPostion = new Vec3(this.node.position.x, this.node.position.y, 0);
        //set index for display layer
        t.polygon = t.getComponent(BoxCollider2D);
        t.polygon.on(Contact2DType.BEGIN_CONTACT, t.onBeginContact, t);
        t.polygon.on(Contact2DType.END_CONTACT, t.onEndContact, t);



    }

    backPosition() {
        let t = this;
        t.node.setSiblingIndex(t.indexOld);
        t.node.position = t.initialPostion;

    }

    onBeginContact(selfCollider: Collider2D, otherCollider: Collider2D, contact: IPhysics2DContact | null) {
        let t = this;
        //  set group for collider
        if (selfCollider.group === PHY_GROUP.Item && (otherCollider.group === PHY_GROUP.Guy)) {
            t.check = true;
            t.other = otherCollider.node;
            t.newCheck.push(otherCollider.node);
        }

    }

    onEndContact(selfCollider: Collider2D, otherCollider: Collider2D, contact: IPhysics2DContact | null) {
        let t = this;
        t.check = false;
        let check = t.newCheck.filter(e => e.name != otherCollider.node.name);
        t.newCheck = check;
        if (t.newCheck.length > 0) {
            t.other = t.newCheck[t.newCheck.length - 1];
        }



    }



    update(deltaTime: number) {

    }
}

