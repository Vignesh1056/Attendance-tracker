
import { Student } from './types';

export const MASTER_STUDENTS: Record<string, string> = {
    "52": "MUGUNTHAN M",
    "53": "MUTHAMILSELVI T",
    "54": "NANDHAKUMAR J",
    "55": "NAVEEN A",
    "56": "NAVEEN P",
    "57": "NIRAIMATHI R",
    "58": "NIVAEDHITHA G",
    "59": "NIVETHITHA R",
    "60": "NIVITHASRI M",
    "61": "PAVITHRA M",
    "62": "PAVITHRA S",
    "63": "POORANACHANDRAN P",
    "64": "PRAKASHINI V",
    "65": "PRANESH S",
    "66": "PRASANNA S",
    "67": "RAHUL PRASATH R",
    "68": "RAISHA HASMATH M",
    "69": "RAMILA DEVI T",
    "70": "SAHANA S V",
    "71": "SAIDEEPAK S",
    "72": "SANDHYAN",
    "73": "SANJAI R",
    "74": "SANJAY V",
    "76": "SANTHOSH KUMAR D",
    "77": "SARVESHWARAN S",
    "78": "SASMITA R",
    "79": "SHABEENA S",
    "80": "SHANMUGAPRIYAN G",
    "81": "SHANMUGAPRIYASHREE J",
    "82": "SHASHWATHI M",
    "83": "SHONMITHA V M",
    "84": "SINDHU R",
    "85": "SRIRAM S",
    "86": "SRIJHAA J",
    "87": "SUBATHRA S",
    "88": "SUGANYA R",
    "89": "SUJEETHA S",
    "90": "SURYANARAYANAN K",
    "91": "SURYANARAYANAN E",
    "92": "SWETHA S",
    "93": "TAMILARASI N",
    "94": "THARUNKUMAR B",
    "95": "THUVARAGESH S",
    "96": "VETRIVEL N",
    "97": "VIGNESHWAR S",
    "98": "VIJAYBASKAR K",
    "99": "VINITHA S",
    "100": "VISHAL R",
    "101": "VISHAL RAJA G"
};

export const INITIAL_STUDENTS: Student[] = Object.entries(MASTER_STUDENTS).map(([id, name]) => {
  const fullId = `2117240010${id.padStart(3, '0')}`;
  return {
    id: fullId,
    name,
    status: 'present' as const,
  };
});
