// The settings each animal was baked with. node tools/farm/animals.mjs <folder with node_modules> <folder with GLB files> [names]
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
// A cow walks hind left, front left, hind right, front right, with two or three hooves on the ground.
const gait=(legs,step,up)=>({step,stand:.63,up,sink:.035,legs})
const cowLegs=[['lbl1_02','lbl2_03','twb.L_04',0,-1,.1],['lfl1_017','lfl2_018','twf.L_019',.75,1],['lbr1_031','lbr2_032','twb.R_033',.5,-1,.1],['lfr1_021','lfr2_022','twf.R_023',.25,1]]
const front=s=>['c_thigh_b_dupli_001'+s[0],'leg_stretch_dupli_001'+s[1],'foot_dupli_001'+s[2]]
const cow2Legs=[['c_thigh_b.l_098','leg_stretch.l_0101','foot.l_0102',0,-1],[...front(['.l_080','.l_083','.l_084']),.75,1],['c_thigh_b.r_0105','leg_stretch.r_0108','foot.r_0109',.5,-1],[...front(['.r_087','.r_090','.r_091']),.25,1]]
const animals={
 cow:{height:1.45,triangles:4200,clips:{kick:{of:2,frames:12,once:1},idle:{of:0,frames:14},
  eat:{of:1,frames:12,bend:{spine6_09:[10],neck2_010:[50,2,0,0,2],neck_011:[14,0],head_012:[-4,5,0,0,3]}},
  walk:{of:1,from:0,to:0,frames:16,time:1.5,floor:1,speed:.7,gait:gait(cowLegs,.66,.13),bend:{neck2_010:[12,3.5,.1,0,2],head_012:[-4,-2.5,.1,0,2],tail2_026:[0,3,0,0,2,9],tail4_028:[0,4,.2,0,2,9]}},
  graze:{of:1,from:0,to:0,frames:14,time:2.3,floor:1,speed:.27,gait:gait(cowLegs,.4,.09),bend:{spine6_09:[10],neck2_010:[50,2,0,0,2],neck_011:[14,0],head_012:[-4,5,0,0,3],tail2_026:[0,0,0,0,1,12],tail4_028:[0,0,0,0,1,14]}}}},
 cow2:{height:1.4,yaw:90,triangles:4200,clips:{kick:{of:0,from:1,to:1,time:1.1,frames:12,once:1,floor:1,bend:{'root.x_01':[0,0,0,20],'c_thigh_b.l_098':[0,0,0,62],'c_thigh_b.r_0105':[0,0,0,54],'leg_stretch.l_0101':[0,0,0,14],'spine_03.x_04':[0,0,0,-20],'neck.x_05':[0,0,0,38]}},idle:{of:0,from:1,to:1,time:4.4,frames:10,bend:{'neck.x_05':[3,3],'head.x_06':[0,4,.3,0,2],'c_tail_01.x_095':[0,7,0,0,2]}},
  eat:{of:0,from:1,to:1,time:3.8,frames:12,bend:{'neck.x_05':[88,2,0,0,2,0,.16],'head.x_06':[-24,5,0,0,3,0,.13]}},
  walk:{of:0,from:1,to:1,frames:16,time:1.6,floor:1,speed:.66,gait:gait(cow2Legs,.66,.13),bend:{'neck.x_05':[10,3.5,.1,0,2],'head.x_06':[-3,-2.5,.1,0,2],'c_tail_01.x_095':[0,3,0,0,2,9]}},
  graze:{of:0,from:1,to:1,frames:14,time:2.4,floor:1,speed:.26,gait:gait(cow2Legs,.4,.09),bend:{'neck.x_05':[88,2,0,0,2,0,.16],'head.x_06':[-24,5,0,0,3,0,.13],'c_tail_01.x_095':[0,0,0,0,1,14]}}}},
 rooster:{height:.55,yaw:-90,triangles:1600,clips:{idle:{of:0,from:0,to:.6,frames:6},call:{of:0,from:.6,to:2.7333,frames:20,once:1},
  walk:{of:0,from:0,to:0,time:1.1,frames:12,floor:1,speed:.3,bend:{Bip01_L_Thigh_28:[0,20,0],Bip01_L_Calf_29:[0,0,0,-30],Bip01_L_HorseLink_30:[0,0,0,40],Bip01_R_Thigh_41:[0,20,.5],Bip01_R_Calf_42:[0,0,.5,-30],Bip01_R_HorseLink_43:[0,0,.5,40],Bip01_Neck_6:[0,7,.1,0,2]}},
  eat:{of:0,from:0,to:0,time:1.6,frames:10,bend:{Bip01_Spine_5:[34,2,0,0,2],Bip01_Neck_6:[52,8,0,0,2],Bip01_Neck1_7:[18],Bip01_L_Clavicle_16:[-52,-8,0,0,2],Bip01_R_Clavicle_22:[-52,-8,0,0,2],Bip01_L_Thigh_28:[-34],Bip01_R_Thigh_41:[-34]}}}},
 goose:{height:.72,triangles:1800,clips:{idle:{of:0,frames:12},
  walk:{of:0,from:0,to:0,time:.95,frames:12,speed:.3,stride:{top:.17,swing:.075,lift:.035},bend:{'Bone.002_4':[0,5,0,0,2]}},
  eat:{of:0,from:0,to:0,time:2,frames:10,bend:{'Bone.001_5':[48],'Bone.002_4':[62,3,0,0,2],'Bone.003_3':[8],'Bone.005_1':[-22,8,0,0,2]}}}},
 goose2:{height:.78,triangles:1600,texture:32,clips:{idle:{of:0,from:2.2,to:4.3333,frames:8},eat:{of:0,from:0,to:2.15,frames:12},
  walk:{of:0,from:2.2,to:2.2,time:.95,frames:12,speed:.3,stride:{top:.18,swing:.075,lift:.035},bend:{joint10_06:[0,4,0,0,2]}}}},
 turkey:{height:.95,triangles:3000,drop:['Background','Ground','Fence'],clips:{idle:{of:1,from:1.0,to:1.0,time:3,frames:8,bend:{'Nexk_016':[0,6],'Head_020':[0,8,.2,0,2]}},
  walk:{of:1,frames:14,speed:.55},angry:{of:0,frames:14,speed:.55}}},
 duck:{height:.42,triangles:1800,clips:{idle:{of:0,from:.0,to:.0,time:3,frames:1},walk:{of:0,frames:12,speed:.3}}},
 flying:{length:1.02,triangles:2000,clips:{idle:{of:0,from:.0833,to:.5,frames:10}}},
 hen:{height:.4,triangles:1500,texture:512,clips:{idle:{of:0,from:0,to:.05,frames:1},walk:{of:0,from:5.6667,to:6.7,frames:12,speed:.27},run:{of:0,from:4,to:4.4667,frames:8,speed:1.3},
  eat:{of:0,from:0,to:0,time:1.5,frames:10,bend:{'CHICKEN_-Spine_01':[34,2,0,0,2],'CHICKEN_-Neck_02':[26,6,0,0,2],'CHICKEN_-Neck1_03':[24,4,0,0,2],'CHICKEN_-Neck2_04':[8]}}}},
 dog:{height:.68,triangles:3600,clips:{idle:{of:0,from:1.8,to:3.8333,frames:12},walk:{of:0,from:5.9331,to:7.2997,frames:16,speed:.55}},marks:{collar:[0,.47,.32]}},
}
const [,,modules,files,...only]=process.argv
for(const [name,o] of Object.entries(animals))if(!only.length||only.includes(name))console.log(execFileSync('node',[fileURLToPath(new URL('bake.mjs',import.meta.url)),modules,files+'/'+name+'.glb',name,JSON.stringify(o)],{encoding:'utf8'}).trim())
