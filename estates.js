// The purchase threshold and the opening of the permanent footprint can
// differ. A compact annex provides the same service until that land opens.
export const estates=[
 ['vineyard','Vineyard',0,0,1110,759,12],
 ['cottage','Hillside Cottage',1,0,1080,465,1],
 ['well','Stone Well',3,0,1390,764,3],
 ['scholar','Scholar’s House',3,0,936,513],
 ['pip','Pip’s Hut',5,0,860,644,8],
 ['trees','Tree Nursery',1,35,947,924],
 ['library','Village Library',3,60,1374,924],
 ['nursery','Verse Nursery',3,35,1295,608],
 ['school','Schoolhouse',5,50,896,432],
 ['sheep','Sheepfold',5,100,856,776],
 ['forge','Blacksmith',8,90,767,448],
 ['treasury','Treasury',8,40,1324,459],
 ['coop','Chicken Coop',8,65,729,799],
 ['scriptorium','Scriptorium',12,150,1498,940,300],
 ['tower','Watchtower',15,125,811,343,16],
 ['market','Market Square',15,75,1552,583,250],
 ['press','Grape Press',15,250,1113,961,180],
 ['bell','Bell Tower',21,100,1698,357,28],
 ['mason','Stonemason',25,200,1471,1102],
 ['fishing','Fisherman’s Cottage',30,175,454,934],
 ['gate','Village Gate',45,125,1380,1338,100],
 ['hall','Great Hall',100,200,2351,1092,825]
].map(([id,name,goal,cost,x,y,artId])=>({id,name,goal,cost,x,y,artId}))
